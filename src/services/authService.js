import {
  signInWithEmailAndPassword,
  signOut,
  verifyPasswordResetCode,
  confirmPasswordReset,
  onAuthStateChanged,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from "firebase/auth";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../config/firebaseConfig";
import auditLogService from "./auditLogService";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

class AuthService {
  async login(email, password) {
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const user = credential.user;

      const adminRef = doc(db, "admins", user.uid);
      const adminSnap = await getDoc(adminRef);

      if (!adminSnap.exists()) {
        await this.logout();
        return {
          success: false,
          message: "Account record not found in database. Contact support.",
        };
      }

      const adminData = adminSnap.data();

      if (adminData.status === "suspended" || adminData.status === "disabled") {
        await this.logout();
        return {
          success: false,
          message: `Your account is currently ${adminData.status}. Access denied.`,
        };
      }

      try {
        await updateDoc(adminRef, { lastLogin: serverTimestamp() });
      } catch (err) {
        console.warn("[AuthService] Could not update lastLogin timestamp:", err);
      }

      try {
        if (auditLogService && typeof auditLogService.logLogin === "function") {
          await auditLogService.logLogin({ uid: user.uid, email: user.email, ...adminData });
        }
      } catch (auditError) {
        console.warn("[AuthService] Audit log error ignored:", auditError);
      }

      return { success: true, user, admin: adminData };
    } catch (error) {
      await this.logout();
      return {
        success: false,
        code: error.code,
        message: this.getErrorMessage(error.code),
      };
    }
  }

  async logout(currentUser = null) {
    try {
      const activeUser = currentUser || auth.currentUser;
      if (activeUser && auditLogService) {
        try {
          await auditLogService.logLogout(activeUser);
        } catch (err) {
          console.warn("[AuthService] Audit log error ignored:", err);
        }
      }
      await signOut(auth);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async changePassword(currentPassword, newPassword, currentUser = {}) {
    try {
      const user = auth.currentUser;
      if (!user || !user.email) {
        return { success: false, message: "No active user session found. Please sign in again." };
      }

      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);

      try {
        await auditLogService.logAction({
          action: "UPDATE_PASSWORD",
          module: "AUTH",
          targetName: user.email,
          details: "Password changed successfully from profile settings.",
          currentUser: { ...user, ...currentUser },
        });
      } catch (logErr) {
        console.warn("[AuthService] Audit log update error ignored:", logErr);
      }

      try {
        await fetch(`${API_URL}/api/admins/notify-password-change`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: user.email,
            name: currentUser?.name || user.displayName || "Admin",
          }),
        });
      } catch (emailErr) {
        console.warn("[AuthService] Password change email alert error ignored:", emailErr);
      }

      return { success: true, message: "Your password has been changed successfully." };
    } catch (error) {
      if (error.code === "auth/wrong-password" || error.code === "auth/invalid-credential") {
        return { success: false, message: "The current password entered is incorrect." };
      }
      return {
        success: false,
        message: this.getErrorMessage(error.code) || "Failed to update password.",
      };
    }
  }

  async forgotPassword(email) {
    try {
      const res = await fetch(`${API_URL}/api/admins/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || "Unable to send reset email." };
      }

      return { success: true, message: data.message };
    } catch (error) {
      return {
        success: false,
        message: "Network error while connecting to server. Please try again later.",
      };
    }
  }

  async verifyResetCode(oobCode) {
    try {
      const email = await verifyPasswordResetCode(auth, oobCode);
      return { success: true, email };
    } catch (error) {
      return {
        success: false,
        message: this.getErrorMessage(error.code) || "Invalid or expired reset link.",
      };
    }
  }

  async confirmNewPassword(oobCode, newPassword) {
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      if (auth.currentUser) {
        const adminRef = doc(db, "admins", auth.currentUser.uid);
        await updateDoc(adminRef, { status: "active", updatedAt: serverTimestamp() });
      }
      return { success: true, message: "Password set successfully! You can now log in." };
    } catch (error) {
      return {
        success: false,
        message: this.getErrorMessage(error.code) || "Failed to set new password.",
      };
    }
  }

  onUserChanged(callback) {
    return onAuthStateChanged(auth, callback);
  }

  getCurrentUser() {
    return auth.currentUser;
  }

  getErrorMessage(code) {
    switch (code) {
      case "auth/invalid-email":
        return "The email address entered is invalid.";
      case "auth/user-disabled":
        return "This account has been disabled.";
      case "auth/user-not-found":
        return "No administrator account found with this email.";
      case "auth/wrong-password":
        return "Incorrect password. Please try again.";
      case "auth/invalid-credential":
        return "Invalid credentials provided.";
      case "auth/too-many-requests":
        return "Account temporarily locked due to failed attempts. Try again later.";
      case "auth/network-request-failed":
        return "Network error. Please check your internet connection.";
      case "auth/expired-action-code":
        return "The password reset link has expired.";
      case "auth/invalid-action-code":
        return "The password reset link is invalid or already used.";
      case "auth/weak-password":
        return "Password must be at least 6 characters long.";
      default:
        return "An unexpected error occurred. Please try again.";
    }
  }
}

export default new AuthService();

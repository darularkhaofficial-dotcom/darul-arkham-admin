import {
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../config/firebaseConfig";

class AdminService {
  /**
   * Get Admin Profile
   */
  async getAdmin(uid) {
    try {
      const adminRef = doc(db, "admins", uid);
      const adminSnap = await getDoc(adminRef);

      if (!adminSnap.exists()) {
        return null;
      }

      return {
        id: adminSnap.id,
        ...adminSnap.data(),
      };
    } catch (error) {
      console.error("Failed to load admin:", error);
      return null;
    }
  }

  /**
   * Update Last Login
   */
  async updateLastLogin(uid) {
    try {
      await updateDoc(doc(db, "admins", uid), {
        lastLogin: serverTimestamp(),
      });

      return true;
    } catch (error) {
      console.error("Failed to update last login:", error);
      return false;
    }
  }

  /**
   * Update Online Status
   */
  async updateOnlineStatus(uid, isOnline = true) {
    try {
      await updateDoc(doc(db, "admins", uid), {
        isOnline,
        lastSeen: serverTimestamp(),
      });

      return true;
    } catch (error) {
      console.error("Failed to update online status:", error);
      return false;
    }
  }

  /**
   * Status Checks
   */
  isActive(admin) {
    return admin?.status === "active";
  }

  isSuspended(admin) {
    return admin?.status === "suspended";
  }

  isDisabled(admin) {
    return admin?.status === "disabled";
  }

  isPending(admin) {
    return admin?.status === "pending";
  }

  /**
   * Role Checks
   */
  isOwner(admin) {
    return admin?.role === "owner";
  }

  isSuperAdmin(admin) {
    return admin?.role === "super_admin";
  }

  isAdmin(admin) {
    return admin?.role === "admin";
  }

  isEditor(admin) {
    return admin?.role === "editor";
  }

  isViewer(admin) {
    return admin?.role === "viewer";
  }

  /**
   * Account Validation
   */
  canLogin(admin) {
    if (!admin) {
      return {
        success: false,
        code: "NOT_ADMIN",
        message: "You are not authorized to access this system.",
      };
    }

    if (this.isDisabled(admin)) {
      return {
        success: false,
        code: "ACCOUNT_DISABLED",
        message: "Your account has been disabled.",
      };
    }

    if (this.isSuspended(admin)) {
      return {
        success: false,
        code: "ACCOUNT_SUSPENDED",
        message: "Your account has been suspended.",
      };
    }

    if (this.isPending(admin)) {
      return {
        success: false,
        code: "ACCOUNT_PENDING",
        message: "Your account is awaiting approval.",
      };
    }

    if (!this.isActive(admin)) {
      return {
        success: false,
        code: "ACCOUNT_INACTIVE",
        message: "Your account is inactive.",
      };
    }

    return {
      success: true,
    };
  }
}

export default new AdminService();
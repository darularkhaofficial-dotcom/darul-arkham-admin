import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../config/firebaseConfig";
import auditLogService from "./auditLogService";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

class AdminService {
  // =========================
  // GET CURRENT ADMIN PROFILE
  // =========================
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
      console.error("Get admin error:", error);
      return null;
    }
  }

  // =========================
  // GET ALL ADMINS
  // =========================
  async getAdmins() {
    try {
      const q = query(
        collection(db, "admins"),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(q);

      return snapshot.docs
        .map((item) => ({
          id: item.id,
          ...item.data(),
        }))
        .filter((admin) => admin.role !== "owner");
    } catch (error) {
      console.error("Get admins error:", error);
      return [];
    }
  }

  // =========================
  // CREATE ADMIN (VIA BACKEND)
  // =========================
  async createAdmin(data, currentUser = {}) {
    try {
      const res = await fetch(`${API_URL}/api/admins/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          role: data.role || "admin",
          permissionOverrides: data.permissionOverrides || {},
        }),
      });

      const responseData = await res.json();
      if (!res.ok) {
        return {
          success: false,
          message: responseData.message || "Failed to create administrator.",
        };
      }

      // Audit Log Creation
      await auditLogService.logAction({
        action: "CREATE",
        module: "ADMINISTRATORS",
        targetName: data.name || data.email,
        details: `Created administrator account for ${data.email} with role "${data.role}"`,
        currentUser,
      });

      return {
        success: true,
        message: responseData.message || "Administrator created successfully.",
      };
    } catch (error) {
      console.error("Create admin error:", error);
      return {
        success: false,
        message: error.message || "Network error while creating administrator.",
      };
    }
  }

  // =========================
  // UPDATE ADMIN (VIA BACKEND)
  // =========================
  async updateAdmin(uid, data, currentUser = {}) {
    try {
      const res = await fetch(`${API_URL}/api/admins/update`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid,
          name: data.name,
          email: data.email,
          role: data.role,
          permissionOverrides: data.permissionOverrides || {},
        }),
      });

      const responseData = await res.json();
      if (!res.ok) {
        return {
          success: false,
          message: responseData.message || "Failed to update administrator.",
        };
      }

      // Audit Log Update
      await auditLogService.logAction({
        action: "UPDATE",
        module: "ADMINISTRATORS",
        targetName: data.name || data.email,
        details: `Updated details and credentials for administrator ${data.email}`,
        currentUser,
      });

      return {
        success: true,
        message: responseData.message || "Administrator updated successfully.",
      };
    } catch (error) {
      console.error("Update admin error:", error);
      return {
        success: false,
        message: error.message || "Network error while updating administrator.",
      };
    }
  }

  // =========================
  // DELETE ADMIN
  // =========================
  async deleteAdmin(uid, targetName = "Admin", currentUser = {}) {
    try {
      const res = await fetch(`${API_URL}/api/admins/${uid}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();
      if (!res.ok) {
        return {
          success: false,
          message: data.message || "Failed to delete administrator.",
        };
      }

      // Audit Log Deletion
      await auditLogService.logAction({
        action: "DELETE",
        module: "ADMINISTRATORS",
        targetName,
        details: `Permanently deleted administrator account (${targetName})`,
        currentUser,
      });

      return {
        success: true,
        message: data.message || "Administrator deleted successfully.",
      };
    } catch (error) {
      console.error("Delete admin error:", error);
      return {
        success: false,
        message: error.message || "Network error while deleting administrator.",
      };
    }
  }

  // =========================
  // CHANGE STATUS
  // =========================
  async updateStatus(uid, status, targetName = "Admin", currentUser = {}) {
    try {
      await updateDoc(doc(db, "admins", uid), {
        status,
        updatedAt: serverTimestamp(),
      });

      // Audit Log Status Change
      await auditLogService.logAction({
        action: "STATUS_CHANGE",
        module: "ADMINISTRATORS",
        targetName,
        details: `Updated account status of ${targetName} to "${status}"`,
        currentUser,
      });

      return { success: true, message: `Status updated to ${status}.` };
    } catch (error) {
      console.error("Update status error:", error);
      return { success: false, message: error.message };
    }
  }

  // =========================
  // CHANGE ROLE
  // =========================
  async updateRole(uid, role, targetName = "Admin", currentUser = {}) {
    try {
      await updateDoc(doc(db, "admins", uid), {
        role,
        updatedAt: serverTimestamp(),
      });

      // Audit Log Role Change
      await auditLogService.logAction({
        action: "ROLE_CHANGE",
        module: "ADMINISTRATORS",
        targetName,
        details: `Updated role of ${targetName} to "${role}"`,
        currentUser,
      });

      return { success: true, message: "Role updated successfully." };
    } catch (error) {
      console.error("Update role error:", error);
      return { success: false, message: error.message };
    }
  }

  // =========================
  // LAST LOGIN
  // =========================
  async updateLastLogin(uid) {
    try {
      await updateDoc(doc(db, "admins", uid), {
        lastLogin: serverTimestamp(),
      });
    } catch (error) {
      console.error("Update last login error:", error);
    }
  }

  // =========================
  // STATUS CHECKS
  // =========================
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

  // =========================
  // ROLE CHECKS
  // =========================
  isOwner(admin) {
    return admin?.role === "owner";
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

  // =========================
  // PERMISSION RULES
  // =========================
  canManageAdmins(admin) {
    return this.isOwner(admin) || this.isAdmin(admin);
  }

  canDeleteAdmin(admin) {
    return this.isOwner(admin) || this.isAdmin(admin);
  }

  // =========================
  // PROTECTION
  // =========================
  canModifyTarget(currentAdmin, targetAdmin) {
    if (!targetAdmin) return false;
    // Nobody can modify the Owner
    if (this.isOwner(targetAdmin)) return false;

    // Admins cannot modify other Admins
    if (this.isAdmin(targetAdmin) && !this.isOwner(currentAdmin)) {
      return false;
    }

    return true;
  }
}

export default new AdminService();

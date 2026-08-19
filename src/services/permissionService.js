import { doc, getDoc } from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import { getRolePermissions } from "../constants/permissions";

class PermissionService {
  async getAdmin(uid) {
    try {
      const adminRef = doc(db, "admins", uid);
      const adminSnap = await getDoc(adminRef);
      if (!adminSnap.exists()) return null;

      return { id: adminSnap.id, ...adminSnap.data() };
    } catch (error) {
      console.error("PermissionService getAdmin Error:", error);
      return null;
    }
  }

  mergePermissions(rolePermissions = [], overrides = {}) {
    const permissionsMap = {};

    // 1. Populate base role permissions
    if (Array.isArray(rolePermissions)) {
      rolePermissions.forEach((perm) => {
        permissionsMap[perm] = true;
      });
    }

    // 2. Apply specific overrides
    Object.keys(overrides).forEach((key) => {
      permissionsMap[key] = Boolean(overrides[key]);
    });

    return permissionsMap;
  }

  async loadPermissions(uid) {
    try {
      const admin = await this.getAdmin(uid);
      if (!admin) return null;

      const basePermissions = getRolePermissions(admin.role);
      const permissions = this.mergePermissions(
        basePermissions,
        admin.permissionOverrides || {}
      );

      return { admin, permissions };
    } catch (error) {
      console.error("PermissionService loadPermissions Error:", error);
      return null;
    }
  }

  hasPermission(permissions = {}, permission = "") {
    if (permissions["*"] === true) return true;
    if (permissions[permission] === true) return true;

    const [module] = permission.split(".");
    if (module && permissions[`${module}.*`] === true) return true;

    return false;
  }

  hasAnyPermission(permissions, requiredPermissions = []) {
    if (permissions?.["*"] === true) return true;
    return requiredPermissions.some((perm) =>
      this.hasPermission(permissions, perm)
    );
  }

  hasAllPermissions(permissions, requiredPermissions = []) {
    if (permissions?.["*"] === true) return true;
    return requiredPermissions.every((perm) =>
      this.hasPermission(permissions, perm)
    );
  }

  hasRole(admin, role) {
    return admin?.role === role;
  }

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
}

export default new PermissionService();

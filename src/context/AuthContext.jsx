import { createContext, useContext, useEffect, useState } from "react";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import authService from "../services/authService";
import adminService from "../services/adminService";
import permissionService from "../services/permissionService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(true);

  const login = async (email, password) => {
    return await authService.login(email, password);
  };

  const logout = async () => {
    await authService.logout();
    setFirebaseUser(null);
    setAdmin(null);
    setPermissions({});
  };

  const hasPermission = (permission) =>
    permissionService.hasPermission(permissions, permission);

  const hasAnyPermission = (permissionKeys = []) =>
    permissionService.hasAnyPermission(permissions, permissionKeys);

  const isOwner = () => permissionService.isOwner(admin);
  const isAdmin = () => permissionService.isAdmin(admin);
  const isEditor = () => permissionService.isEditor(admin);
  const isViewer = () => permissionService.isViewer(admin);

  useEffect(() => {
    const unsubscribe = authService.onUserChanged(async (user) => {
      try {
        if (!user) {
          setFirebaseUser(null);
          setAdmin(null);
          setPermissions({});
          setLoading(false);
          return;
        }

        const result = await permissionService.loadPermissions(user.uid);

        if (!result || !result.admin) {
          await authService.logout();
          setFirebaseUser(null);
          setAdmin(null);
          setPermissions({});
          setLoading(false);
          return;
        }

        let { admin: adminData, permissions: loadedPermissions } = result;

        if (adminData.status === "suspended" || adminData.status === "disabled") {
          await authService.logout();
          setFirebaseUser(null);
          setAdmin(null);
          setPermissions({});
          setLoading(false);
          return;
        }

        if (adminData.status === "pending") {
          const adminRef = doc(db, "admins", user.uid);
          await updateDoc(adminRef, {
            status: "active",
            updatedAt: serverTimestamp(),
          });
          adminData.status = "active";
        }

        setFirebaseUser(user);
        setAdmin(adminData);
        setPermissions(loadedPermissions);

        await adminService.updateLastLogin(user.uid);
      } catch (error) {
        console.error("Auth state initialization error:", error);
        setFirebaseUser(null);
        setAdmin(null);
        setPermissions({});
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const value = {
    firebaseUser,
    admin,
    permissions,
    loading,
    login,
    logout,
    hasPermission,
    hasAnyPermission,
    isOwner,
    isAdmin,
    isEditor,
    isViewer,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

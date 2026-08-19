import { useState, useEffect, useCallback } from "react";
import adminService from "../services/adminService";
import { useAuth } from "../context/AuthContext";

const useAdministrators = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const { admin: currentAdmin } = useAuth();

  const fetchAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getAdmins();
      setAdmins(data);
    } catch (error) {
      console.error("Error fetching administrators:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  const createAdmin = async (data) => {
    const res = await adminService.createAdmin(data, currentAdmin);
    if (res.success) await fetchAdmins();
    return res;
  };

  const updateAdmin = async (uid, data) => {
    const res = await adminService.updateAdmin(uid, data, currentAdmin);
    if (res.success) await fetchAdmins();
    return res;
  };

  const deleteAdmin = async (uid) => {
    const res = await adminService.deleteAdmin(uid, currentAdmin);
    if (res.success) await fetchAdmins();
    return res;
  };

  const updateRole = async (uid, role) => {
    const res = await adminService.updateRole(uid, role, currentAdmin);
    if (res.success) await fetchAdmins();
    return res;
  };

  const updateStatus = async (uid, status) => {
    const res = await adminService.updateStatus(uid, status, currentAdmin);
    if (res.success) await fetchAdmins();
    return res;
  };

  return {
    admins,
    loading,
    refreshAdmins: fetchAdmins,
    createAdmin,
    updateAdmin,
    deleteAdmin,
    updateRole,
    updateStatus,
  };
};

export default useAdministrators;

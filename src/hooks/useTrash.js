import { useState, useEffect, useCallback } from "react";
import trashService from "../services/trashService";
import { useAuth } from "../context/AuthContext";

const useTrash = () => {
  const [trash, setTrash] = useState([]);
  const [loading, setLoading] = useState(true);
  const { admin: currentAdmin } = useAuth();

  const refresh = useCallback(async () => {
    setLoading(true);

    const data = await trashService.getTrash();

    setTrash(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const restore = async (item) => {
    const result = await trashService.restore(item, currentAdmin);

    if (result.success) {
      await refresh();
    }

    return result;
  };

  const deletePermanently = async (item) => {
    const result = await trashService.deletePermanently(item, currentAdmin);

    if (result.success) {
      await refresh();
    }

    return result;
  };

  return {
    trash,
    loading,
    refresh,
    restore,
    deletePermanently,
  };
};

export default useTrash;

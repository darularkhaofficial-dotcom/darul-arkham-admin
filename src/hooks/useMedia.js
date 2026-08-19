import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";

const useMedia = () => {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const { admin: currentAdmin } = useAuth();

  const getService = async () => {
    const module = await import("../services/mediaService");
    return module.default;
  };

  const refresh = useCallback(async () => {
    setLoading(true);
    const service = await getService();
    const data = await service.getMedia();
    setMedia(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    media,
    loading,
    refresh,
    createMedia: async (data) => (await getService()).createMedia(data, currentAdmin),
    updateMedia: async (id, data) => (await getService()).updateMedia(id, data, currentAdmin),
    moveToTrash: async (mediaItem) => (await getService()).moveToTrash(mediaItem, currentAdmin),
    restore: async (mediaItem) => (await getService()).restore(mediaItem, currentAdmin),
    deletePermanently: async (mediaItem) => (await getService()).deletePermanently(mediaItem, currentAdmin),
  };
};

export default useMedia;

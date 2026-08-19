import { useState, useEffect, useCallback } from "react";
import settingsService from "../services/settingsService";

const useSettings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await settingsService.getSettings();
    setSettings(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveSettings = async (data, user) => {
    const result = await settingsService.saveSettings(data, user);
    if (result.success) {
      await refresh();
    }
    return result;
  };

  const updateSection = async (sectionKey, sectionData, user) => {
    const result = await settingsService.updateSection(sectionKey, sectionData, user);
    if (result.success) {
      await refresh();
    }
    return result;
  };

  return {
    settings,
    loading,
    refresh,
    saveSettings,
    updateSection,
  };
};

export default useSettings;

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import settingsService from "../services/settingsService";

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 🚀 Listen for real-time changes in Firestore
    const settingsDocRef = doc(db, "settings", "system");

    const unsubscribe = onSnapshot(
      settingsDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setSettings({
            ...settingsService.getDefaultSettings(),
            ...docSnap.data(),
          });
        } else {
          // Initialize defaults if document doesn't exist yet
          const defaults = settingsService.getDefaultSettings();
          setSettings(defaults);
          settingsService.saveSettings(defaults);
        }
        setLoading(false);
      },
      (error) => {
        console.error("[SettingsContext] Real-time listener error:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await settingsService.getSettings();
      setSettings(data || {});
    } catch (error) {
      console.error("[SettingsContext] Failed to refresh settings:", error);
    }
  }, []);

  const value = {
    settings,
    loading,
    refreshSettings,

    // Dynamic shortcuts updated in real-time
    general: settings?.general || {},
    administrators: settings?.administrators || {},
    subjects: settings?.subjects || {},
    lessons: settings?.lessons || {},
    media: settings?.media || {},
    trash: settings?.trash || {},
    auditLogs: settings?.auditLogs || {},
    notifications: settings?.notifications || {},
    security: settings?.security || {},
    appearance: settings?.appearance || {},
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useGlobalSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useGlobalSettings must be used inside SettingsProvider.");
  }
  return context;
};

export default SettingsContext;

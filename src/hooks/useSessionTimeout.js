import { useEffect, useRef } from "react";

import { useAuth } from "../context/AuthContext";
import { useGlobalSettings } from "../context/SettingsContext";

const DEFAULT_TIMEOUT_MINUTES = 30;

const ACTIVITY_EVENTS = [
  "mousemove",
  "mousedown",
  "click",
  "keydown",
  "keypress",
  "keyup",
  "scroll",
  "touchstart",
  "touchmove",
];

const useSessionTimeout = () => {
  const { firebaseUser, logout } = useAuth();
  const { settings } = useGlobalSettings();

  const timerRef = useRef(null);

  // Read timeout from Settings (fallback to 30 minutes)
  const timeoutMinutes =
    settings?.administrators?.sessionTimeoutMinutes ??
    DEFAULT_TIMEOUT_MINUTES;

  const sessionTimeout =
    timeoutMinutes * 60 * 1000;

  useEffect(() => {
    if (!firebaseUser) {
      return;
    }

    const clearExistingTimer = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const startTimer = () => {
      clearExistingTimer();

      timerRef.current = setTimeout(async () => {
        try {
          console.log(
            "[Session] Session expired. Logging out..."
          );

          await logout();
        } catch (error) {
          console.error(
            "[Session] Logout failed:",
            error
          );
        }
      }, sessionTimeout);
    };

    const resetTimer = () => {
      startTimer();
    };

    // Start the timer immediately
    startTimer();

    // Reset the timer whenever the user is active
    ACTIVITY_EVENTS.forEach((event) =>
      window.addEventListener(event, resetTimer)
    );

    return () => {
      clearExistingTimer();

      ACTIVITY_EVENTS.forEach((event) =>
        window.removeEventListener(event, resetTimer)
      );
    };
  }, [firebaseUser, logout, sessionTimeout]);
};

export default useSessionTimeout;
import React from "react";
import { useGlobalSettings } from "../../context/SettingsContext";
import styles from "./Logo.module.css";

const Logo = ({ showText = true, className = "" }) => {
  const globalSettings = useGlobalSettings() || {};
  const general = globalSettings.general || {};
  const appearance = globalSettings.appearance || {};

  const siteName = general.siteName || "Darul Arkham";
  const systemSubtitle = general.systemSubtitle || "CMS";
  const logoUrl = appearance?.logoUrl || general.logo || null;

  // Generate initials fallback if no image logo is present
  const getInitials = (name) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const initials = getInitials(siteName);

  return (
    <div className={`${styles.logo} ${className}`.trim()}>
      <div className={styles.icon}>
        {logoUrl ? (
          <img src={logoUrl} alt={siteName} className={styles.logoImage} />
        ) : (
          <span>{initials}</span>
        )}
      </div>

      {showText && (
        <div className={styles.text}>
          <h3>{siteName}</h3>
          <small>{systemSubtitle}</small>
        </div>
      )}
    </div>
  );
};

export default Logo;

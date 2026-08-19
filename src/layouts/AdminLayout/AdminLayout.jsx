import React from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import MobileSidebar from "./MobileSidebar";
import Header from "./Header";

import { useUI } from "../../context/UIContext";
import { useGlobalSettings } from "../../context/SettingsContext";

import styles from "./AdminLayout.module.css";

const AdminLayout = () => {
  const ui = useUI() || {};
  const {
    sidebarCollapsed = false,
    mobileSidebarOpen = false,
    closeMobileSidebar = () => {},
  } = ui;

  const globalSettings = useGlobalSettings() || {};
  const settings = globalSettings.settings || globalSettings;
  const general = settings?.general || {};

  const siteName = general.siteName || "Darul Arkham CMS";
  const organizationName = general.organizationName || "Administration Portal";
  const maintenanceMode = general.maintenanceMode || false;

  return (
    <div className={styles.layout}>
      <Sidebar />
      <MobileSidebar />

      {mobileSidebarOpen && (
        <div
          className={styles.overlay}
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />
      )}

      <div
        className={`${styles.main} ${
          sidebarCollapsed ? styles.collapsed : ""
        }`}
      >
        <Header
          siteName={siteName}
          organizationName={organizationName}
          maintenanceMode={maintenanceMode}
        />

        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

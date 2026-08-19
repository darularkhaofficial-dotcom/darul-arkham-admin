import React from "react";
import {
  FiBook,
  FiLayers,
  FiUsers,
  FiImage,
  FiPlus,
  FiUpload,
  FiSettings,
  FiTrash2,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useGlobalSettings } from "../../context/SettingsContext";
import useDashboard from "../../hooks/useDashboard";
import { LoadingSpinner } from "../../ui";
import { PERMISSIONS } from "../../constants/permissions";

import styles from "./Dashboard.module.css";

const Dashboard = () => {
  const navigate = useNavigate();

  const auth = useAuth() || {};
  const { admin = {}, hasPermission = () => false } = auth;

  const dashboardData = useDashboard() || {};
  const { stats = {}, activities = [], loading: dashboardLoading = false } = dashboardData;

  const settingsState = useGlobalSettings() || {};
  const general = settingsState.general || settingsState.settings?.general || {};
  const auditLogs = settingsState.auditLogs || settingsState.settings?.auditLogs || {};

  const siteName = general.siteName || "Darul Arkham CMS";
  const systemVersion = general.systemVersion || "1.0.0";
  const timezone = general.timezone || "Africa/Lagos";
  const maxDisplayLogs = auditLogs.maxDisplayLogs || 3;

  const allStatCards = [
    {
      title: "Subjects",
      value: stats?.subjects ?? 0,
      icon: FiBook,
      route: "/subjects",
      permission: PERMISSIONS.SUBJECTS?.VIEW,
    },
    {
      title: "Lessons",
      value: stats?.lessons ?? 0,
      icon: FiLayers,
      route: "/lessons",
      permission: PERMISSIONS.LESSONS?.VIEW,
    },
    {
      title: "Administrators",
      value: stats?.admins ?? 0,
      icon: FiUsers,
      route: "/administrators",
      permission: PERMISSIONS.ADMINS?.VIEW,
    },
    {
      title: "Media Files",
      value: stats?.media ?? 0,
      icon: FiImage,
      route: "/media",
      permission: PERMISSIONS.MEDIA?.VIEW,
    },
    {
      title: "Trash",
      value: stats?.trash ?? 0,
      icon: FiTrash2,
      route: "/trash",
      permission: PERMISSIONS.TRASH?.VIEW,
    },
  ];

  const statCards = allStatCards.filter((card) =>
    card.permission ? hasPermission(card.permission) : true
  );

  const formatTime = (date) => {
    if (!date) return "";
    try {
      const now = new Date();
      const eventDate = new Date(date);
      const diffMs = now - eventDate;
      const diffMins = Math.floor(diffMs / (1000 * 60));

      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;

      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;

      return eventDate.toLocaleString("en-US", {
        timeZone: timezone,
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  if (dashboardLoading) {
    return (
      <div className={styles.loadingContainer}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      <section className={styles.welcome}>
        <div>
          <h1>Welcome back, {admin?.displayName || admin?.name || "Administrator"}</h1>
          <p>
            Manage subjects, lessons, administrators, media, and deleted items from your central workspace.
          </p>
        </div>
      </section>

      <section className={styles.statsGrid}>
        {statCards.map((card) => (
          <div
            key={card.title}
            className={styles.statCard}
            onClick={() => card.route && navigate(card.route)}
            role="button"
            tabIndex={0}
          >
            <div>
              <span className={styles.label}>{card.title}</span>
              <h2 className={styles.value}>{card.value}</h2>
            </div>

            <div className={styles.iconBox}>
              <card.icon size={26} />
            </div>
          </div>
        ))}
      </section>

      <section className={styles.content}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>Recent Activity</h3>
            {hasPermission(PERMISSIONS.ADMINS?.VIEW) && (
              <button
                type="button"
                className={styles.viewAllLink}
                onClick={() => navigate("/audit")}
              >
                View All
              </button>
            )}
          </div>

          {!activities || activities.length === 0 ? (
            <p className={styles.empty}>No recent system activity recorded.</p>
          ) : (
            <div className={styles.activityList}>
              {activities.slice(0, maxDisplayLogs).map((item, idx) => {
                const actionText = item.action || "SYSTEM EVENT";
                const user = item.userName || item.userEmail || "System Admin";
                const detailsText =
                  item.details ||
                  (item.targetName && item.targetName !== "-"
                    ? `Updated ${item.targetName}`
                    : item.description || "Activity recorded.");

                return (
                  <div key={item.id || idx} className={styles.activityItem}>
                    <div className={styles.activityHeader}>
                      <span className={styles.activityBadge}>{actionText}</span>
                      <span className={styles.activityTime}>
                        {formatTime(item.createdAt)}
                      </span>
                    </div>

                    <p className={styles.activityDetail}>
                      <strong>{user}</strong>: {detailsText}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Quick Actions</h3>

          <div className={styles.actions}>
            {hasPermission(PERMISSIONS.SUBJECTS?.CREATE) && (
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => navigate("/subjects")}
              >
                <FiPlus size={18} />
                Add Subject
              </button>
            )}

            {hasPermission(PERMISSIONS.LESSONS?.CREATE) && (
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => navigate("/lessons")}
              >
                <FiUpload size={18} />
                Upload Lesson
              </button>
            )}

            {hasPermission(PERMISSIONS.TRASH?.VIEW) && (
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => navigate("/trash")}
              >
                <FiTrash2 size={18} />
                Manage Trash
              </button>
            )}

            {hasPermission(PERMISSIONS.SETTINGS?.VIEW) && (
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => navigate("/settings")}
              >
                <FiSettings size={18} />
                System Settings
              </button>
            )}
          </div>
        </div>
      </section>

      <section className={styles.panel}>
        <h3 className={styles.panelTitle}>System Information</h3>

        <div className={styles.systemGrid}>
          <div className={styles.systemCard}>
            <span>CMS Platform</span>
            <strong>{siteName}</strong>
          </div>

          <div className={styles.systemCard}>
            <span>Build Version</span>
            <strong>{systemVersion}</strong>
          </div>

          <div className={styles.systemCard}>
            <span>Assigned Role</span>
            <strong>
              {admin?.role?.replace("_", " ")?.toUpperCase() || "ADMINISTRATOR"}
            </strong>
          </div>

          <div className={styles.systemCard}>
            <span>Account Status</span>
            <strong className={styles.statusActive}>
              {admin?.status?.toUpperCase() || "ACTIVE"}
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;

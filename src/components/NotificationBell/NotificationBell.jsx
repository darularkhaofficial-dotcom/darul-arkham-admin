import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
} from "firebase/firestore";
import {
  FiBell,
  FiCheckCircle,
  FiUser,
  FiBook,
  FiLayers,
  FiTrash2,
  FiInfo,
  FiSettings,
  FiShield,
  FiLock,
} from "react-icons/fi";

import { db } from "../../config/firebaseConfig";
import { useAuth } from "../../context/AuthContext";
import { PERMISSIONS } from "../../constants/permissions";
import styles from "./NotificationBell.module.css";

const STORAGE_KEY = "last_viewed_notifications_time";
const MAX_DROPDOWN_DISPLAY = 5;

const getNotificationIcon = (action = "", module = "") => {
  const combined = `${action} ${module}`.toLowerCase();

  if (combined.includes("auth") || combined.includes("login") || combined.includes("password")) {
    return FiLock;
  }
  if (combined.includes("admin") || combined.includes("user")) {
    return FiUser;
  }
  if (combined.includes("subject")) {
    return FiBook;
  }
  if (combined.includes("lesson")) {
    return FiLayers;
  }
  if (combined.includes("delete") || combined.includes("trash")) {
    return FiTrash2;
  }
  if (combined.includes("setting")) {
    return FiSettings;
  }
  if (combined.includes("notice")) {
    return FiShield;
  }
  if (combined.includes("success") || combined.includes("backup")) {
    return FiCheckCircle;
  }
  return FiInfo;
};

const formatTimeAgo = (timestamp) => {
  if (!timestamp) return "Just now";
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
  const seconds = Math.floor((new Date() - date) / 1000);

  if (isNaN(seconds) || seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

const NotificationBell = () => {
  const navigate = useNavigate();
  const auth = useAuth() || {};
  const hasPermission = auth.hasPermission || (() => false);

  const canViewAudit = hasPermission(PERMISSIONS.ADMINS?.VIEW);

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch up to 20 recent items to accurately calculate unread counts > 5
  useEffect(() => {
    if (!canViewAudit) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, "auditLogs"),
      orderBy("createdAt", "desc"),
      limit(20)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const lastViewedTime = parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10);

        let unreads = 0;
        const fetchedLogs = snapshot.docs.map((doc) => {
          const data = doc.data();
          const createdAtDate = data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt || 0);
          const itemTime = createdAtDate.getTime();

          const isUnread = itemTime > lastViewedTime;
          if (isUnread) unreads++;

          const formattedAction = data.action
            ? data.action.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase())
            : "System Activity";

          const title = data.module
            ? `${data.module.toUpperCase()}: ${formattedAction}`
            : formattedAction;

          const description =
            data.details ||
            (data.targetName && data.targetName !== "-" ? `Target: ${data.targetName}` : "") ||
            (data.userName ? `By ${data.userName}` : "");

          return {
            id: doc.id,
            title,
            description,
            time: formatTimeAgo(data.createdAt),
            isUnread,
            icon: getNotificationIcon(data.action || "", data.module || ""),
          };
        });

        setNotifications(fetchedLogs);
        setUnreadCount(unreads);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching notifications:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [canViewAudit]);

  if (!canViewAudit) return null;

  const handleToggle = () => {
    const nextOpenState = !open;
    setOpen(nextOpenState);

    if (nextOpenState) {
      localStorage.setItem(STORAGE_KEY, Date.now().toString());
      setUnreadCount(0);
      setNotifications((prev) =>
        prev.map((item) => ({ ...item, isUnread: false }))
      );
    }
  };

  // Limit display to 5 items in the dropdown view
  const displayedNotifications = notifications.slice(0, MAX_DROPDOWN_DISPLAY);

  return (
    <div className={styles.container} ref={containerRef}>
      <button
        type="button"
        className={styles.button}
        onClick={handleToggle}
        aria-label="Toggle Notifications"
      >
        <FiBell size={20} />

        {unreadCount > 0 && (
          <span className={styles.badge}>
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className={styles.dropdown}>
          <div className={styles.header}>
            <h4>Activity Notifications</h4>
            {unreadCount > 0 ? (
              <span className={styles.countBadge}>{unreadCount} new</span>
            ) : (
              <span className={styles.countBadge}>{displayedNotifications.length} recent</span>
            )}
          </div>

          <div className={styles.list}>
            {loading ? (
              <p className={styles.stateMessage}>Loading notifications...</p>
            ) : displayedNotifications.length === 0 ? (
              <p className={styles.stateMessage}>No recent activity found.</p>
            ) : (
              displayedNotifications.map((item) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={item.id}
                    className={`${styles.item} ${item.isUnread ? styles.unread : ""}`}
                    onClick={() => {
                      setOpen(false);
                      navigate("/audit");
                    }}
                  >
                    <div className={styles.icon}>
                      <IconComponent size={18} />
                    </div>

                    <div className={styles.content}>
                      <p className={styles.title}>{item.title}</p>
                      {item.description && (
                        <p className={styles.description}>{item.description}</p>
                      )}
                      <span className={styles.time}>{item.time}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <button
            type="button"
            className={styles.footer}
            onClick={() => {
              setOpen(false);
              navigate("/audit");
            }}
          >
            {notifications.length > MAX_DROPDOWN_DISPLAY
              ? `View All Notifications (${notifications.length}+)`
              : "View Full Audit Trail"}
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;

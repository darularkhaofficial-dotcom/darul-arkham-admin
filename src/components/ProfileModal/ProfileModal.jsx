import React from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../../context/AuthContext";
import styles from "./ProfileModal.module.css";

const ProfileModal = ({ isOpen, onClose, onOpenChangePassword }) => {
  const { admin, firebaseUser } = useAuth() || {};

  if (!isOpen) return null;

  const initials =
    admin?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "A";

  const modalContent = (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>My Profile</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            &times;
          </button>
        </div>

        <div className={styles.avatar}>{initials}</div>

        <div className={styles.details}>
          <div className={styles.item}>
            <span>Full Name</span>
            <strong>{admin?.name || "N/A"}</strong>
          </div>

          <div className={styles.item}>
            <span>Email Address</span>
            <strong>{firebaseUser?.email || admin?.email || "N/A"}</strong>
          </div>

          <div className={styles.item}>
            <span>Role</span>
            <span className={styles.badge}>
              {admin?.role ? admin.role.replace("_", " ").toUpperCase() : "ADMIN"}
            </span>
          </div>

          <div className={styles.item}>
            <span>Account Status</span>
            <span className={`${styles.statusBadge} ${styles[admin?.status || "active"]}`}>
              {admin?.status?.toUpperCase() || "ACTIVE"}
            </span>
          </div>
        </div>

        <div className={styles.actions}>
          {onOpenChangePassword && (
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => {
                onClose();
                onOpenChangePassword();
              }}
            >
              Change Password
            </button>
          )}

          <button type="button" className={styles.button} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default ProfileModal;

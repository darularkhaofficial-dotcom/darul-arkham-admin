import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { PasswordInput, Alert, Button } from "../../ui";
import authService from "../../services/authService";
import styles from "./ChangePasswordModal.module.css";

const COOLDOWN_SECONDS = 30;

const ChangePasswordModal = ({ isOpen, onClose }) => {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleClose = () => {
    setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setError("");
    setSuccess("");
    setCooldown(0);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.currentPassword) {
      return setError("Please enter your current password.");
    }
    if (!form.newPassword || form.newPassword.length < 6) {
      return setError("New password must be at least 6 characters long.");
    }
    if (form.newPassword === form.currentPassword) {
      return setError("New password must be different from your current password.");
    }
    if (form.newPassword !== form.confirmPassword) {
      return setError("New passwords do not match.");
    }

    try {
      setLoading(true);

      const result = await authService.changePassword(
        form.currentPassword,
        form.newPassword
      );

      if (result.success) {
        setSuccess(result.message || "Your password has been changed successfully.");
        setCooldown(COOLDOWN_SECONDS);

        setTimeout(() => {
          handleClose();
        }, 2000);
      } else {
        setError(result.message || "Failed to update password.");
      }
    } catch (err) {
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const modalContent = (
    <div className={styles.overlay} onClick={handleClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Change Password</h2>
          <button className={styles.closeBtn} onClick={handleClose} disabled={loading}>
            &times;
          </button>
        </div>

        {error && <Alert type="error">{error}</Alert>}
        {success && <Alert type="success">{success}</Alert>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <PasswordInput
            label="Current Password"
            name="currentPassword"
            placeholder="Enter current password"
            value={form.currentPassword}
            onChange={handleChange}
            disabled={loading || cooldown > 0}
            required
          />

          <PasswordInput
            label="New Password"
            name="newPassword"
            placeholder="Enter new password (min. 6 chars)"
            value={form.newPassword}
            onChange={handleChange}
            disabled={loading || cooldown > 0}
            required
          />

          <PasswordInput
            label="Confirm New Password"
            name="confirmPassword"
            placeholder="Re-enter new password"
            value={form.confirmPassword}
            onChange={handleChange}
            disabled={loading || cooldown > 0}
            required
          />

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </button>

            <Button type="submit" loading={loading} disabled={cooldown > 0}>
              {cooldown > 0 ? `Please wait ${cooldown}s` : "Update Password"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default ChangePasswordModal;

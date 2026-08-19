import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useGlobalSettings } from "../../context/SettingsContext";
import { Card, Button, PasswordInput, Alert } from "../../ui";
import authService from "../../services/authService";
import styles from "./Login.module.css";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const oobCode = searchParams.get("oobCode");

  const globalSettings = useGlobalSettings() || {};
  const general = globalSettings.general || {};
  const appearance = globalSettings.appearance || {};

  const siteName = general.siteName || "Darul Arkham CMS";
  const logo = appearance?.logoUrl || general.logo || null;

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const verifyCode = async () => {
      if (!oobCode) {
        setError("Invalid or missing password reset link.");
        setLoading(false);
        return;
      }

      try {
        const result = await authService.verifyResetCode(oobCode);
        if (result.success) {
          setEmail(result.email);
        } else {
          setError(result.message || "Invalid or expired reset link.");
        }
      } catch (err) {
        setError(err.message || "Failed to verify reset token.");
      } finally {
        setLoading(false);
      }
    };

    verifyCode();
  }, [oobCode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!newPassword || newPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);
      const result = await authService.confirmNewPassword(oobCode, newPassword);

      if (result.success) {
        setSuccess(
          "Your password has been reset successfully! Redirecting to login..."
        );
        setTimeout(() => {
          navigate("/login");
        }, 2500);
      } else {
        setError(result.message || "Failed to update password.");
      }
    } catch (err) {
      setError(err.message || "An error occurred while updating your password.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <Card className={styles.card}>
          <p style={{ textAlign: "center", color: "#666" }}>
            Verifying secure reset link...
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <div className={styles.logo}>
          {logo && (
            <img
              src={logo}
              alt={siteName}
              className={styles.logoImage}
            />
          )}
          <h1>{siteName}</h1>
          <p>Create New Password</p>
        </div>

        {error && <Alert type="error">{error}</Alert>}
        {success && <Alert type="success">{success}</Alert>}

        {!success && email && (
          <form onSubmit={handleSubmit} className={styles.form} noValidate>
            <p style={{ fontSize: "14px", color: "#666", marginBottom: "15px" }}>
              Setting new password for: <strong>{email}</strong>
            </p>

            <PasswordInput
              label="New Password"
              name="newPassword"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={submitting}
              required
            />

            <PasswordInput
              label="Confirm New Password"
              name="confirmPassword"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={submitting}
              required
            />

            <Button type="submit" fullWidth loading={submitting}>
              Reset Password
            </Button>
          </form>
        )}

        {error && !email && (
          <div style={{ textAlign: "center", marginTop: "1rem" }}>
            <button
              type="button"
              className={styles.forgot}
              onClick={() => navigate("/forgot-password")}
            >
              Request a new reset link
            </button>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ResetPassword;

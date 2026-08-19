import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGlobalSettings } from "../../context/SettingsContext";
import { Card, Button, Input, Alert } from "../../ui";
import authService from "../../services/authService";
import styles from "./Login.module.css";

const COOLDOWN_SECONDS = 60;

const ForgotPassword = () => {
  const navigate = useNavigate();
  const globalSettings = useGlobalSettings() || {};
  const general = globalSettings.general || {};
  const appearance = globalSettings.appearance || {};

  const siteName = general.siteName || "Darul Arkham CMS";
  const logo = appearance?.logoUrl || general.logo || null;

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your registered email address.");
      return;
    }

    try {
      setLoading(true);
      const result = await authService.forgotPassword(trimmedEmail);

      if (result.success) {
        setSuccess(result.message || "A reset link has been sent to your email address.");
        setCooldown(COOLDOWN_SECONDS);
      } else {
        setError(result.message || "Failed to process password reset request.");
      }
    } catch (err) {
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <div className={styles.logo}>
          {logo && <img src={logo} alt={siteName} className={styles.logoImage} />}
          <h1>{siteName}</h1>
          <p>Reset Account Password</p>
        </div>

        {error && <Alert type="error">{error}</Alert>}
        {success && <Alert type="success">{success}</Alert>}

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <p style={{ fontSize: "0.875rem", color: "#666", marginBottom: "1rem" }}>
            Enter your registered admin email address to receive a secure password reset link.
          </p>

          <Input
            label="Email Address"
            type="email"
            name="email"
            placeholder="e.g. admin@darularkham.org"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading || cooldown > 0}
            autoComplete="email"
            required
          />

          <Button type="submit" fullWidth loading={loading} disabled={cooldown > 0}>
            {cooldown > 0
              ? `Resend available in ${cooldown}s`
              : success
              ? "Send Reset Link Again"
              : "Send Reset Link"}
          </Button>

          <div style={{ textAlign: "center", marginTop: "1rem" }}>
            <button
              type="button"
              className={styles.forgot}
              disabled={loading}
              onClick={() => navigate("/login")}
            >
              Back to Sign In
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default ForgotPassword;

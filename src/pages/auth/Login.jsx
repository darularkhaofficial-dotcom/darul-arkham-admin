import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useGlobalSettings } from "../../context/SettingsContext";
import { Card, Input, PasswordInput, Checkbox, Button, Alert } from "../../ui";
import styles from "./Login.module.css";

const Login = () => {
  const navigate = useNavigate();
  const auth = useAuth() || {};
  const { login } = auth;

  const globalSettings = useGlobalSettings() || {};
  const general = globalSettings.general || {};
  const appearance = globalSettings.appearance || {};

  const [form, setForm] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const siteName = general.siteName || "Darul Arkham CMS";
  const organizationName = general.organizationName || "Administration Portal";
  const systemVersion = general.systemVersion || "1.0.0";
  const logo = appearance?.logoUrl || general.logo || null;
  const maintenanceMode = general.maintenanceMode === true;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    navigate("/forgot-password");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!form.email || !form.password) {
      setError("Please fill in both email and password.");
      return;
    }

    try {
      setLoading(true);
      if (typeof login === "function") {
        const result = await login(form.email, form.password, form.rememberMe);
        if (!result?.success) {
          setError(result?.message || "Failed to authenticate.");
        } else {
          navigate("/dashboard");
        }
      }
    } catch (err) {
      setError(err.message || "An unexpected error occurred.");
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
          <p>{organizationName}</p>
        </div>

        {maintenanceMode && (
          <Alert type="warning">
            The system is in maintenance mode. Super Admins can still sign in.
          </Alert>
        )}

        {error && <Alert type="error">{error}</Alert>}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <Input
            label="Email Address"
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            disabled={loading}
            autoComplete="email"
            required
          />

          <PasswordInput
            label="Password"
            name="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            disabled={loading}
            autoComplete="current-password"
            required
          />

          <div className={styles.options}>
            <Checkbox
              label="Remember me"
              name="rememberMe"
              checked={form.rememberMe}
              onChange={handleChange}
              disabled={loading}
            />

            <button
              type="button"
              className={styles.forgot}
              disabled={loading}
              onClick={handleForgotPassword}
            >
              Forgot Password?
            </button>
          </div>

          <Button type="submit" fullWidth loading={loading}>
            Sign In
          </Button>
        </form>

        <div className={styles.footer}>
          <span>Version {systemVersion}</span>
        </div>
      </Card>
    </div>
  );
};

export default Login;

import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useGlobalSettings } from "../context/SettingsContext";

import { LoadingSpinner, Alert } from "../ui";

const ProtectedRoute = () => {
  const location = useLocation();

  const {
    firebaseUser,
    admin,
    loading,
    isOwner,
    isSuperAdmin,
  } = useAuth();

  const {
    settings,
    loading: settingsLoading,
  } = useGlobalSettings();

  // Wait until authentication and settings are loaded
  if (loading || settingsLoading) {
    return (
      <LoadingSpinner
        text="Loading..."
        fullScreen
      />
    );
  }

  // User is not authenticated
  if (!firebaseUser || !admin) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  const general = settings?.general || {};

  const maintenanceMode =
    general.maintenanceMode === true;

  // Allow Owners and Super Administrators to bypass maintenance mode
  const canBypassMaintenance =
    (typeof isOwner === "function" && isOwner()) ||
    (typeof isSuperAdmin === "function" && isSuperAdmin());

  if (maintenanceMode && !canBypassMaintenance) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          padding: "2rem",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "600px",
          }}
        >
          <Alert type="warning">
            <h2
              style={{
                marginBottom: "1rem",
              }}
            >
              System Maintenance
            </h2>

            <p>
              The administration workspace is
              currently undergoing scheduled
              maintenance.
            </p>

            <p style={{ marginTop: "1rem" }}>
              Please try again later or contact
              your system administrator if you
              believe this is an error.
            </p>
          </Alert>
        </div>
      </div>
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
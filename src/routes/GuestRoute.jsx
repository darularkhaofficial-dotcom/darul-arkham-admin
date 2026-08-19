import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoadingSpinner } from "../ui";

const GuestRoute = () => {
  const { firebaseUser, admin, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner text="Loading workspace..." fullScreen />;
  }

  // If the user is already authenticated, send them straight to dashboard
  if (firebaseUser && admin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default GuestRoute;

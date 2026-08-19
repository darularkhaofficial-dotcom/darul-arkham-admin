import {
  Navigate,
  Outlet,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const PermissionRoute = ({
  permission,
}) => {
  const { hasPermission } =
    useAuth();

  if (
    permission &&
    !hasPermission(permission)
  ) {
    return (
      <Navigate
        to="/unauthorized"
        replace
      />
    );
  }

  return <Outlet />;
};

export default PermissionRoute;
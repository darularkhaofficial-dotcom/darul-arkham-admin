import React from "react";
import { useAuth } from "../context/AuthContext";

const Can = ({ perform, performAny, children, fallback = null }) => {
  const { hasPermission, hasAnyPermission } = useAuth();

  if (perform && hasPermission(perform)) {
    return <>{children}</>;
  }

  if (performAny && hasAnyPermission(performAny)) {
    return <>{children}</>;
  }

  return fallback;
};

export default Can;

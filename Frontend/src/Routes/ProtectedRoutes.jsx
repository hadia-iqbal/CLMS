import React from "react";
import { Navigate } from "react-router-dom";
import { getDefaultRoute } from "../utils/getDefaultRoute";

export function ProtectedRoute({ user, requiredPermission, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userPermissions = user.permissions || [];
  const isAllowed = userPermissions.includes(requiredPermission);

  if (!isAllowed) {
    return <Navigate to={getDefaultRoute(user)} replace />;
  }

  return children;
}

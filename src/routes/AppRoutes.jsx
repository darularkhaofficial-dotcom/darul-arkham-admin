import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import PermissionRoute from "./PermissionRoute";
import GuestRoute from "./GuestRoute"; 

import {
  Login,
  Unauthorized,
  ForgotPassword,
  ResetPassword,
} from "../pages/auth";

import Dashboard from "../pages/dashboard";
import Subjects from "../pages/subjects";
import Lessons from "../pages/lessons";
import Media from "../pages/media";
import Administrators from "../pages/administrators";
import AuditLogs from "../pages/audit";
import Trash from "../pages/trash";
import Settings from "../pages/settings";

import AdminLayout from "../layouts/AdminLayout/AdminLayout";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public / Guest-Only Routes */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        {/* Alias redirect to fix nested URL hits like /login/forgot-password */}
        <Route
          path="/login/forgot-password"
          element={<Navigate to="/forgot-password" replace />}
        />
      </Route>

      {/* Shared Access Route */}
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route element={<PermissionRoute permission="subjects.view" />}>
            <Route path="/subjects" element={<Subjects />} />
          </Route>

          <Route element={<PermissionRoute permission="lessons.view" />}>
            <Route path="/lessons" element={<Lessons />} />
          </Route>

          <Route element={<PermissionRoute permission="media.view" />}>
            <Route path="/media" element={<Media />} />
          </Route>

          <Route element={<PermissionRoute permission="admins.view" />}>
            <Route path="/administrators" element={<Administrators />} />
          </Route>

          <Route element={<PermissionRoute permission="audit.view" />}>
            <Route path="/audit" element={<AuditLogs />} />
          </Route>

          <Route element={<PermissionRoute permission="trash.view" />}>
            <Route path="/trash" element={<Trash />} />
          </Route>

          <Route element={<PermissionRoute permission="settings.view" />}>
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>
      </Route>

      {/* Global Fallback Redirects */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;

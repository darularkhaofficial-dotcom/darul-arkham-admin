import React, { useState, useEffect } from "react";
import {
  FiPlus,
  FiEdit,
  FiUserX,
  FiUserCheck,
  FiTrash2,
  FiKey,
  FiCheckSquare,
  FiSquare,
  FiShield,
  FiLock,
} from "react-icons/fi";
import {
  PageHeader,
  DataTable,
  ActionMenu,
  StatusBadge,
  ConfirmDialog,
} from "../../components";
import { Button, Modal, Input, Select, Alert, Checkbox } from "../../ui";
import useAdministrators from "../../hooks/useAdministrators";
import adminService from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";
import { 
  PERMISSION_GROUPS, 
  PERMISSIONS, 
  getRolePermissions 
} from "../../constants/permissions";
import Can from "../../components/Can";
import styles from "./Administrators.module.css";

// Helper to compute active permissions without granting everything by default
const getEffectivePermissionsMap = (role, permissionOverrides = {}) => {
  const basePermissions = getRolePermissions(role) || [];
  const map = {};

  basePermissions.forEach((perm) => {
    map[perm] = true;
  });

  Object.keys(permissionOverrides).forEach((key) => {
    map[key] = Boolean(permissionOverrides[key]);
  });

  return map;
};

const Administrators = () => {
  const auth = useAuth() || {};
  const currentAdmin = auth.admin || {};
  const hasPermission = auth.hasPermission || (() => false);

  const {
    admins,
    loading,
    createAdmin,
    updateAdmin,
    updateStatus,
    deleteAdmin,
  } = useAdministrators();

  const canView = hasPermission(PERMISSIONS.ADMINS?.VIEW);
  const canCreate = hasPermission(PERMISSIONS.ADMINS?.CREATE);
  const canEdit = hasPermission(PERMISSIONS.ADMINS?.EDIT);
  const canDelete = hasPermission(PERMISSIONS.ADMINS?.DELETE);
  const canManageRoles = hasPermission(PERMISSIONS.ADMINS?.MANAGE_ROLES);

  const emptyForm = {
    name: "",
    email: "",
    role: "admin",
    permissionOverrides: getEffectivePermissionsMap("admin", {}),
  };

  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [modalType, setModalType] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: "", message: "" });

  useEffect(() => {
    if (!alert.show) return;
    const timer = setTimeout(
      () => setAlert({ show: false, type: "", message: "" }),
      5000
    );
    return () => clearTimeout(timer);
  }, [alert.show]);

  const showAlert = (type, message) => setAlert({ show: true, type, message });

  const resetForm = () => {
    setForm(emptyForm);
    setEditing(null);
    setModalType(null);
    setAlert({ show: false, type: "", message: "" });
  };

  const handleRoleChange = (newRole) => {
    setForm((prev) => ({
      ...prev,
      role: newRole,
      permissionOverrides: getEffectivePermissionsMap(newRole, {}),
    }));
  };

  const handlePermissionToggle = (key, checked) => {
    setForm((prev) => ({
      ...prev,
      permissionOverrides: {
        ...prev.permissionOverrides,
        [key]: checked,
      },
    }));
  };

  const handleCategoryToggle = (group, selectAll) => {
    setForm((prev) => {
      const newOverrides = { ...prev.permissionOverrides };
      group.permissions.forEach((perm) => {
        newOverrides[perm.key] = selectAll;
      });
      return { ...prev, permissionOverrides: newOverrides };
    });
  };

  const isCategoryFullySelected = (group) => {
    return group.permissions.every((perm) =>
      Boolean(form.permissionOverrides?.[perm.key])
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing && !canEdit) {
      return showAlert("error", "You lack permission to edit administrators.");
    }
    if (!editing && !canCreate) {
      return showAlert("error", "You lack permission to create administrators.");
    }
    if (!form.name.trim()) return showAlert("error", "Administrator name is required.");
    if (!form.email.trim()) return showAlert("error", "Email address is required.");

    setSaving(true);
    try {
      const result = editing
        ? await updateAdmin(editing.id, form)
        : await createAdmin(form);

      if (!result.success) throw new Error(result.message);

      showAlert("success", result.message);
      setTimeout(() => resetForm(), 1200);
    } catch (error) {
      showAlert("error", error.message || "An unexpected error occurred.");
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (admin, type) => {
    setEditing(admin);
    const effectivePermissions = getEffectivePermissionsMap(
      admin.role || "admin",
      admin.permissionOverrides || {}
    );

    setForm({
      name: admin.name || "",
      email: admin.email || "",
      role: admin.role || "admin",
      permissionOverrides: effectivePermissions,
    });
    setModalType(type);
  };

  const columns = [
    { key: "name", title: "Name" },
    { key: "email", title: "Email" },
    {
      key: "role",
      title: "Role",
      render: (r) => (r.role ? r.role.replace("_", " ").toUpperCase() : "N/A"),
    },
    {
      key: "status",
      title: "Status",
      render: (r) => <StatusBadge status={r.status || "active"} />,
    },
    {
      key: "actions",
      title: "Actions",
      render: (r) => {
        const canModify = adminService.canModifyTarget(currentAdmin, r);
        const menuItems = [];

        if (canEdit && canModify) {
          menuItems.push({
            label: "Edit Profile",
            icon: FiEdit,
            onClick: () => openEditModal(r, "edit"),
          });
        }

        if (canManageRoles && canModify) {
          menuItems.push({
            label: "Permissions",
            icon: FiKey,
            onClick: () => openEditModal(r, "permissions"),
          });
        }

        if (canEdit && canModify) {
          menuItems.push({
            label: r.status === "disabled" ? "Activate" : "Deactivate",
            icon: r.status === "disabled" ? FiUserCheck : FiUserX,
            onClick: async () => {
              const newStatus = r.status === "disabled" ? "active" : "disabled";
              const res = await updateStatus(r.id, newStatus);
              showAlert(res.success ? "success" : "error", res.message);
            },
          });
        }

        if (canDelete && adminService.canManageAdmins(currentAdmin) && canModify) {
          menuItems.push({
            label: "Delete",
            icon: FiTrash2,
            onClick: () => setDeleteItem(r),
          });
        }

        return menuItems.length > 0 ? <ActionMenu items={menuItems} /> : <span>-</span>;
      },
    },
  ];

  if (!canView) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <FiLock size={48} />
        <h2>Access Denied</h2>
        <p>You do not have permission to view Administrators.</p>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        title="Administrators"
        action={
          <Can perform={PERMISSIONS.ADMINS?.CREATE}>
            <Button onClick={() => setModalType("create")}>
              <FiPlus /> Add Administrator
            </Button>
          </Can>
        }
      />

      {!modalType && alert.show && (
        <Alert type={alert.type} onClose={() => setAlert({ show: false })}>
          {alert.message}
        </Alert>
      )}

      <DataTable loading={loading} data={admins} columns={columns} />

      <Modal open={modalType === "create" || modalType === "edit"} onClose={resetForm}>
        <div style={{ display: "flex", flexDirection: "column", maxHeight: "82vh" }}>
          <div
            className={styles.modalHeader}
            style={{
              display: "flex",
              justify: "space-between",
              alignItems: "center",
              marginBottom: "1rem",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "1.25rem" }}>
              {modalType === "edit" ? "Edit Administrator Profile" : "Add Administrator"}
            </h2>
            <button className={styles.closeBtn} onClick={resetForm} type="button">
              ✖️
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ overflowY: "auto", flex: 1 }}>
              {alert.show && (
                <div style={{ marginBottom: "1rem" }}>
                  <Alert type={alert.type} onClose={() => setAlert({ show: false })}>
                    {alert.message}
                  </Alert>
                </div>
              )}

              <div style={{ marginBottom: "1rem" }}>
                <Input
                  label="Full Name"
                  name="name"
                  placeholder="Enter full name"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <Input
                  label="Email Address"
                  name="email"
                  type="email"
                  placeholder="Enter email address"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>

              <div style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "500" }}>
                  Role
                </label>
                <Select
                  value={form.role}
                  onChange={(e) => handleRoleChange(e.target.value)}
                  disabled={!canManageRoles}
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                </Select>
                <p style={{ fontSize: "0.78rem", color: "#888", marginTop: "0.4rem" }}>
                  The assigned role provides default access permissions automatically.
                </p>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justify: "flex-end",
                gap: "0.75rem",
                paddingTop: "1rem",
                borderTop: "1px solid rgba(255, 255, 255, 0.1)",
              }}
            >
              <Button type="button" variant="secondary" onClick={resetForm} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : modalType === "edit" ? "Save Changes" : "Create & Send Invite"}
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      <Modal open={modalType === "permissions"} onClose={resetForm}>
        <div style={{ display: "flex", flexDirection: "column", maxHeight: "82vh" }}>
          <div
            className={styles.modalHeader}
            style={{
              display: "flex",
              justify: "space-between",
              alignItems: "center",
              marginBottom: "1rem",
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: "1.25rem" }}>Permissions Configuration</h2>
              <p style={{ margin: 0, fontSize: "0.82rem", opacity: 0.7 }}>
                {editing?.name} ({editing?.role?.replace("_", " ")?.toUpperCase()})
              </p>
            </div>
            <button className={styles.closeBtn} onClick={resetForm} type="button">
              ✖️
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
            <div style={{ overflowY: "auto", flex: 1, paddingRight: "0.25rem" }}>
              {alert.show && (
                <div style={{ marginBottom: "1rem" }}>
                  <Alert type={alert.type} onClose={() => setAlert({ show: false })}>
                    {alert.message}
                  </Alert>
                </div>
              )}

              <div
                style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "8px",
                  padding: "1rem",
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontWeight: "600",
                    marginBottom: "1rem",
                  }}
                >
                  <FiShield /> Configured Permissions
                </label>

                {PERMISSION_GROUPS.map((group) => {
                  const fullySelected = isCategoryFullySelected(group);

                  return (
                    <div
                      key={group.category}
                      style={{
                        marginBottom: "1rem",
                        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                        paddingBottom: "0.75rem",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justify: "space-between",
                          alignItems: "center",
                          marginBottom: "0.5rem",
                        }}
                      >
                        <strong style={{ fontSize: "0.875rem", opacity: 0.9 }}>
                          {group.category}
                        </strong>
                        {group.permissions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleCategoryToggle(group, !fullySelected)}
                            style={{
                              background: "none",
                              border: "none",
                              color: "#38bdf8",
                              cursor: "pointer",
                              fontSize: "0.75rem",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.25rem",
                            }}
                          >
                            {fullySelected ? <FiSquare /> : <FiCheckSquare />}
                            {fullySelected ? "Deselect All" : "Select All"}
                          </button>
                        )}
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                        {group.permissions.map((perm) => (
                          <div key={perm.key}>
                            <Checkbox
                              label={perm.label}
                              checked={Boolean(form.permissionOverrides?.[perm.key])}
                              onChange={(e) =>
                                handlePermissionToggle(perm.key, e.target.checked)
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justify: "flex-end",
                gap: "0.75rem",
                paddingTop: "1rem",
                marginTop: "0.5rem",
                borderTop: "1px solid rgba(255, 255, 255, 0.1)",
              }}
            >
              <Button type="button" variant="secondary" onClick={resetForm} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Update Permissions"}
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteItem}
        title="Delete Administrator"
        message={`Are you sure you want to delete "${deleteItem?.name}"?`}
        onConfirm={async () => {
          if (!canDelete) return;
          const res = await deleteAdmin(deleteItem.id);
          showAlert(res.success ? "success" : "error", res.message);
          setDeleteItem(null);
        }}
        onCancel={() => setDeleteItem(null)}
      />
    </div>
  );
};

export default Administrators;

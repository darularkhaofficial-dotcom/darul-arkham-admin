import React, { useState, useEffect, useMemo } from "react";
import { FiRotateCcw, FiTrash2, FiLock } from "react-icons/fi";
import {
  PageHeader,
  DataTable,
  ActionMenu,
  ConfirmDialog,
  DaysRemainingBadge,
} from "../../components";
import { Alert } from "../../ui";
import useTrash from "../../hooks/useTrash";
import useSettings from "../../hooks/useSettings";
import { useAuth } from "../../context/AuthContext";
import { PERMISSIONS } from "../../constants/permissions";
import styles from "./Trash.module.css";

const Trash = () => {
  const { hasPermission } = useAuth();
  const { trash, loading, restore, deletePermanently, refresh } = useTrash();
  const { settings } = useSettings();

  const canView = hasPermission(PERMISSIONS.TRASH.VIEW);
  const canRestore = hasPermission(PERMISSIONS.TRASH.RESTORE);
  const canDelete = hasPermission(PERMISSIONS.TRASH.DELETE_PERMANENT);

  const [deleteItem, setDeleteItem] = useState(null);
  const [alert, setAlert] = useState({ show: false, type: "", message: "" });

  useEffect(() => {
    if (!alert.show) return;
    const timer = setTimeout(() => {
      setAlert({ show: false, type: "", message: "" });
    }, 5000);
    return () => clearTimeout(timer);
  }, [alert.show]);

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "-";
    const date = typeof timestamp.toDate === "function" 
      ? timestamp.toDate() 
      : new Date(timestamp);
    return date.toLocaleDateString();
  };

  const columns = useMemo(() => [
    { key: "name", title: "Name" },
    {
      key: "collection",
      title: "Type",
      render: (row) => (
        <span className={`${styles.type} ${styles[row.collection?.slice(0, -1)] || ""}`}>
          {row.collection ? row.collection.charAt(0).toUpperCase() + row.collection.slice(1) : ""}
        </span>
      ),
    },
    {
      key: "deletedAt",
      title: "Deleted",
      render: (row) => formatDate(row.deletedAt),
    },
    {
      key: "remaining",
      title: "Remaining",
      render: (row) => (
        <DaysRemainingBadge 
          deleteAfter={row.deletedAt} 
          maxDays={settings?.trash?.deleteAfterDays ?? 7} 
        />
      ),
    },
    {
      key: "actions",
      title: "Actions",
      render: (row) => {
        const items = [];
        if (canRestore) {
          items.push({
            label: "Restore",
            icon: FiRotateCcw,
            onClick: async () => {
              const result = await restore(row);
              showAlert(result.success ? "success" : "error", result.message);
              refresh();
            },
          });
        }
        if (canDelete) {
          items.push({
            label: "Delete",
            icon: FiTrash2,
            onClick: () => setDeleteItem(row),
          });
        }

        return items.length > 0 ? <ActionMenu items={items} /> : <span>-</span>;
      },
    },
  ], [canRestore, canDelete, settings, restore, refresh]);

  if (!canView) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <FiLock size={48} />
        <h2>Access Denied</h2>
        <p>You do not have permission to view Trash items.</p>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader title="Trash" />

      {alert.show && (
        <Alert type={alert.type} onClose={() => setAlert({ show: false, type: "", message: "" })}>
          {alert.message}
        </Alert>
      )}

      <DataTable loading={loading} data={trash} columns={columns} />

      <ConfirmDialog
        open={!!deleteItem}
        title="Delete Permanently"
        message={`Are you sure you want to permanently delete "${deleteItem?.name}"? This will delete the file from Cloudinary and cannot be undone.`}
        onConfirm={async () => {
          if (!canDelete) return;
          const result = await deletePermanently(deleteItem);
          showAlert(result.success ? "success" : "error", result.message);
          refresh();
          setDeleteItem(null);
        }}
        onCancel={() => setDeleteItem(null)}
      />
    </div>
  );
};

export default Trash;

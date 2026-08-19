import React, { useState, useEffect } from "react";
import { FiInfo, FiLock } from "react-icons/fi";
import { PageHeader, DataTable, StatusBadge, ActionMenu } from "../../components";
import { Alert, Modal } from "../../ui";
import useAuditLogs from "../../hooks/useAuditLogs";
import { useAuth } from "../../context/AuthContext";
import { PERMISSIONS } from "../../constants/permissions";
import styles from "./AuditLogs.module.css";

const AuditLogs = () => {
  const auth = useAuth() || {};
  const hasPermission = auth.hasPermission || (() => false);

  // Updated to dedicated AUDIT.VIEW permission
  const canView = hasPermission(PERMISSIONS.AUDIT?.VIEW);

  const { logs, loading, loadingMore, hasMore, error, loadMore } = useAuditLogs();
  const [selectedLog, setSelectedLog] = useState(null);
  const [alert, setAlert] = useState({ show: false, type: "", message: "" });

  useEffect(() => {
    if (error) setAlert({ show: true, type: "error", message: String(error) });
  }, [error]);

  const formatDate = (date) => {
    if (!date) return "-";
    try {
      let dateObj = typeof date?.toDate === "function" ? date.toDate() : new Date(date);
      return isNaN(dateObj.getTime())
        ? "-"
        : dateObj.toLocaleString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          });
    } catch {
      return "-";
    }
  };

  const columns = [
    { key: "createdAt", title: "Timestamp", render: (r) => formatDate(r?.createdAt) },
    { key: "action", title: "Action", render: (r) => <StatusBadge status={String(r?.action || "EVENT").toLowerCase()} /> },
    { key: "module", title: "Module", render: (r) => String(r?.module || "SYSTEM") },
    {
      key: "userName",
      title: "User",
      render: (r) => (
        <div className={styles.userInfo}>
          <strong className={styles.userName}>{String(r?.userName || "Admin")}</strong>
          <span className={styles.userEmail}>{String(r?.userEmail || "-")}</span>
        </div>
      ),
    },
    { key: "targetName", title: "Target", render: (r) => String(r?.targetName || "-") },
    { key: "details", title: "Details", render: (r) => String(r?.details || "-") },
    {
      key: "actions",
      title: "Actions",
      render: (r) => (
        <ActionMenu
          items={[
            {
              label: "View Details",
              icon: FiInfo,
              onClick: () => setSelectedLog(r),
            },
          ]}
        />
      ),
    },
  ];

  if (!canView) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <FiLock size={48} />
        <h2>Access Denied</h2>
        <p>You do not have permission to view Audit Logs.</p>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader title="Audit Logs" />

      {alert.show && (
        <Alert type={alert.type} onClose={() => setAlert({ show: false })}>
          {alert.message}
        </Alert>
      )}

      <DataTable loading={loading} data={Array.isArray(logs) ? logs : []} columns={columns} />

      {hasMore && !loading && (
        <div className={styles.paginationFooter}>
          <button className={styles.loadMoreBtn} onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? "Loading..." : "Load Older Logs"}
          </button>
        </div>
      )}

      <Modal open={!!selectedLog} onClose={() => setSelectedLog(null)}>
        <div className={styles.modalHeader}>
          <h2>Event Details</h2>
          <button className={styles.closeBtn} onClick={() => setSelectedLog(null)}>
            ✖️
          </button>
        </div>
        {selectedLog && (
          <div className={styles.modalContent}>
            <p><strong>Module:</strong> {String(selectedLog?.module || "-")}</p>
            <p><strong>Action:</strong> {String(selectedLog?.action || "-")}</p>
            <p><strong>User:</strong> {String(selectedLog?.userName || "Admin")} ({String(selectedLog?.userEmail || "-")})</p>
            <p><strong>Target:</strong> {String(selectedLog?.targetName || "-")}</p>
            <p><strong>Timestamp:</strong> {formatDate(selectedLog?.createdAt)}</p>
            <p><strong>Details:</strong> {String(selectedLog?.details || "-")}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AuditLogs;

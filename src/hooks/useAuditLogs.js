import { useState, useEffect, useCallback, useRef } from "react";
import auditLogService from "../services/auditLogService";

export default function useAuditLogs(initialModuleFilter = "ALL") {
  const [logs, setLogs] = useState([]);
  const [moduleFilter, setModuleFilter] = useState(initialModuleFilter);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState(null);

  const lastVisibleRef = useRef(null);

  const fetchLogs = useCallback(async (reset = true) => {
    if (reset) {
      setLoading(true);
      setError(null);
      lastVisibleRef.current = null;
    } else {
      setLoadingMore(true);
    }

    try {
      const result = await auditLogService.getAuditLogs({
        pageSize: 30,
        lastVisible: reset ? null : lastVisibleRef.current,
      });

      if (result.error) {
        setError(result.error);
      } else {
        setLogs((prev) => (reset ? result.logs : [...prev, ...result.logs]));
        lastVisibleRef.current = result.lastVisible;
        setHasMore(result.hasMore);
      }
    } catch (err) {
      console.error("[useAuditLogs] Fetch Error:", err);
      setError(err.message || "Failed to fetch logs");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs(true);
  }, [fetchLogs]);

  const filteredLogs = logs.filter((log) => {
    if (moduleFilter !== "ALL" && log.module !== moduleFilter) {
      return false;
    }

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();

    return (
      log.action?.toLowerCase().includes(q) ||
      log.userName?.toLowerCase().includes(q) ||
      log.userEmail?.toLowerCase().includes(q) ||
      log.targetName?.toLowerCase().includes(q) ||
      log.details?.toLowerCase().includes(q)
    );
  });

  return {
    logs: filteredLogs,
    rawLogs: logs,
    loading,
    loadingMore,
    hasMore,
    error,
    moduleFilter,
    setModuleFilter,
    searchQuery,
    setSearchQuery,
    refresh: () => fetchLogs(true),
    loadMore: () => fetchLogs(false),
  };
}

import { useState, useEffect, useCallback } from "react";
import dashboardService from "../services/dashboardService";

export default function useDashboard() {
  const [stats, setStats] = useState({
    subjects: 0,
    lessons: 0,
    admins: 0,
    media: 0,
    trash: 0,
  });

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const data = await dashboardService.getDashboardData();
      setStats(data.stats);
      setActivities(data.activities);
    } catch (error) {
      console.error("[useDashboard] Error loading dashboard:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return {
    stats,
    activities,
    loading,
    refresh: loadDashboard,
  };
}

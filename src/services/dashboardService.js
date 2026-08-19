import {
  collection,
  getCountFromServer,
  query,
  where,
  orderBy,
  limit,
  getDocs,
} from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import settingsService from "./settingsService";

class DashboardService {
  /**
   * Fetch system counters from Firestore collections
   */
  async getStats() {
    try {
      // Query non-trashed items for core counters
      const subjectsQuery = query(
        collection(db, "subjects"),
        where("status", "!=", "trashed")
      );
      const lessonsQuery = query(
        collection(db, "lessons"),
        where("status", "!=", "trashed")
      );
      const adminsQuery = query(collection(db, "admins"));
      const mediaQuery = query(
        collection(db, "media"),
        where("status", "!=", "trashed")
      );

      // Queries to compute aggregated trash count
      const trashedSubjectsQuery = query(
        collection(db, "subjects"),
        where("status", "==", "trashed")
      );
      const trashedLessonsQuery = query(
        collection(db, "lessons"),
        where("status", "==", "trashed")
      );
      const trashedMediaQuery = query(
        collection(db, "media"),
        where("status", "==", "trashed")
      );
      const trashedNoticesQuery = query(
        collection(db, "notices"),
        where("status", "==", "trashed")
      );

      const [
        subjectsSnap,
        lessonsSnap,
        adminsSnap,
        mediaSnap,
        trashedSubSnap,
        trashedLesSnap,
        trashedMedSnap,
        trashedNotSnap,
      ] = await Promise.all([
        getCountFromServer(subjectsQuery),
        getCountFromServer(lessonsQuery),
        getCountFromServer(adminsQuery),
        getCountFromServer(mediaQuery),
        getCountFromServer(trashedSubjectsQuery),
        getCountFromServer(trashedLessonsQuery),
        getCountFromServer(trashedMediaQuery),
        getCountFromServer(trashedNoticesQuery),
      ]);

      const totalTrash =
        trashedSubSnap.data().count +
        trashedLesSnap.data().count +
        trashedMedSnap.data().count +
        trashedNotSnap.data().count;

      return {
        subjects: subjectsSnap.data().count,
        lessons: lessonsSnap.data().count,
        admins: adminsSnap.data().count,
        media: mediaSnap.data().count,
        trash: totalTrash,
      };
    } catch (error) {
      console.error("[DashboardService] Failed to load statistics:", error);
      return {
        subjects: 0,
        lessons: 0,
        admins: 0,
        media: 0,
        trash: 0,
      };
    }
  }

  /**
   * Fetch recent system activities matching auditLogService schema,
   * respecting global audit log settings.
   */
  async getRecentActivity() {
    try {
      // Respect Audit Logs Settings toggle
      const auditSettings = await settingsService.getSection("auditLogs");
      if (auditSettings?.enabled === false) {
        return [];
      }

      const fetchLimit = auditSettings?.maxDisplayLogs || 5;

      const q = query(
        collection(db, "auditLogs"),
        orderBy("createdAt", "desc"),
        limit(fetchLimit)
      );

      const snapshot = await getDocs(q);

      return snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : null,
        };
      });
    } catch (error) {
      console.error("[DashboardService] Failed to load activities:", error);
      return [];
    }
  }

  /**
   * Consolidated call for stats and activities
   */
  async getDashboardData() {
    const [stats, activities] = await Promise.all([
      this.getStats(),
      this.getRecentActivity(),
    ]);

    return {
      stats,
      activities,
    };
  }
}

export default new DashboardService();

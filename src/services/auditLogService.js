import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  startAfter,
  where,
  doc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db, auth } from "../config/firebaseConfig";

const COLLECTION_NAME = "auditLogs";

class AuditLogService {
  getCollectionRef() {
    return collection(db, COLLECTION_NAME);
  }

  getUserIdentity(user = {}) {
    const fallbackAuth = auth?.currentUser || {};
    const name =
      user.name ||
      user.displayName ||
      user.fullName ||
      fallbackAuth.displayName ||
      (user.email ? user.email.split("@")[0] : null) ||
      (fallbackAuth.email ? fallbackAuth.email.split("@")[0] : "Admin");

    const email = user.email || user.userEmail || fallbackAuth.email || "";
    return { userName: name, userEmail: email };
  }

  // Reads toggle setting directly from settings/system doc
  async isAuditEnabled() {
    try {
      const settingsSnap = await getDoc(doc(db, "settings", "system"));
      if (settingsSnap.exists()) {
        const data = settingsSnap.data();
        return data.auditLogs?.enabled ?? data.audit?.enabled ?? true;
      }
      return true;
    } catch (error) {
      console.error("[AuditLogService] Failed to check audit setting:", error);
      return true;
    }
  }

  async logAction({
    action = "EVENT",
    module = "SYSTEM",
    targetName = "-",
    details = "",
    userName,
    userEmail,
    currentUser = {},
  }) {
    try {
      const enabled = await this.isAuditEnabled();
      if (!enabled) return { success: true, skipped: true };

      const identity = this.getUserIdentity(currentUser);
      const finalUserName = userName || identity.userName;
      const finalUserEmail =
        userEmail !== undefined && userEmail !== ""
          ? userEmail
          : identity.userEmail;

      await addDoc(this.getCollectionRef(), {
        action: action.toUpperCase(),
        module: module.toUpperCase(),
        targetName,
        details,
        userName: finalUserName,
        userEmail: finalUserEmail,
        createdAt: serverTimestamp(),
      });
      return { success: true };
    } catch (error) {
      console.error("[AuditLogService] Failed to record audit log:", error);
      return { success: false, error: error.message };
    }
  }

  async getAuditLogs({
    pageSize = 30,
    lastVisible = null,
    moduleFilter = "ALL",
    actionFilter = "ALL",
  } = {}) {
    try {
      let constraints = [];

      if (moduleFilter && moduleFilter !== "ALL") {
        constraints.push(where("module", "==", moduleFilter.toUpperCase()));
      }
      if (actionFilter && actionFilter !== "ALL") {
        constraints.push(where("action", "==", actionFilter.toUpperCase()));
      }

      constraints.push(orderBy("createdAt", "desc"));

      if (lastVisible) {
        constraints.push(startAfter(lastVisible));
      }

      constraints.push(limit(pageSize));

      const q = query(this.getCollectionRef(), ...constraints);
      const snapshot = await getDocs(q);

      const logs = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
        };
      });

      const newLastVisible = snapshot.docs[snapshot.docs.length - 1] || null;

      return {
        logs,
        lastVisible: newLastVisible,
        hasMore: snapshot.docs.length === pageSize,
        error: null,
      };
    } catch (error) {
      console.error("[AuditLogService] Fetch error:", error);
      return { logs: [], lastVisible: null, hasMore: false, error: error.message };
    }
  }
}

export default new AuditLogService();

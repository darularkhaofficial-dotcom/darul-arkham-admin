import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import auditLogService from "./auditLogService";

const COLLECTION = "subjects";

class SubjectService {
  normalizeName(name = "") {
    return name.trim().toLowerCase();
  }

  async getSubjects() {
    try {
      const q = query(collection(db, COLLECTION), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);

      const lessonsQuery = query(collection(db, "lessons"));
      const lessonsSnapshot = await getDocs(lessonsQuery);
      const activeLessons = lessonsSnapshot.docs
        .map((d) => d.data())
        .filter((l) => l.status !== "trashed");

      return snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const actualCount = activeLessons.filter(
          (l) => l.subjectId === docSnap.id
        ).length;
        return {
          id: docSnap.id,
          ...data,
          lessonCount: actualCount,
        };
      });
    } catch (error) {
      console.error("Get Subjects Error:", error);
      return [];
    }
  }

  async createSubject(data, currentUser = {}, subjectSettings = {}) {
    try {
      const name = data.name ? data.name.trim() : "";
      const description = data.description ? data.description.trim() : "";

      // 1. Validate Description Requirement based on Settings
      if (subjectSettings.requireDescription && !description) {
        return {
          success: false,
          message: "A subject description is required based on system settings.",
        };
      }

      // 2. Validate Duplicate Name based on Settings
      const normalizedName = this.normalizeName(name);
      if (!subjectSettings.allowDuplicateNames) {
        const dup = await getDocs(
          query(
            collection(db, COLLECTION),
            where("normalizedName", "==", normalizedName)
          )
        );
        if (!dup.empty) {
          return {
            success: false,
            message: "A subject with this name already exists.",
          };
        }
      }

      const userId = currentUser.uid || currentUser.id || "admin";
      const initialStatus = subjectSettings.defaultStatus || "active";

      await addDoc(collection(db, COLLECTION), {
        name,
        description,
        normalizedName,
        lessonCount: 0,
        status: initialStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: userId,
      });

      // Audit Log
      try {
        await auditLogService.logAction({
          action: "CREATE",
          module: "SUBJECTS",
          targetName: name,
          details: `Created subject "${name}" with initial status "${initialStatus}".`,
          currentUser,
        });
      } catch (logErr) {
        console.warn("Audit logging failed silently:", logErr);
      }

      return { success: true, message: "Subject created successfully." };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async updateSubject(id, data, currentUser = {}, subjectSettings = {}) {
    try {
      const name = data.name ? data.name.trim() : "";
      const description = data.description ? data.description.trim() : "";

      // 1. Validate Description Requirement
      if (subjectSettings.requireDescription && !description) {
        return {
          success: false,
          message: "A subject description is required based on system settings.",
        };
      }

      // 2. Validate Duplicate Name if modified
      const normalizedName = this.normalizeName(name);
      if (!subjectSettings.allowDuplicateNames) {
        const dup = await getDocs(
          query(
            collection(db, COLLECTION),
            where("normalizedName", "==", normalizedName)
          )
        );
        const hasDuplicateOtherThanSelf = dup.docs.some((d) => d.id !== id);
        if (hasDuplicateOtherThanSelf) {
          return {
            success: false,
            message: "Another subject with this name already exists.",
          };
        }
      }

      await updateDoc(doc(db, COLLECTION, id), {
        name,
        description,
        normalizedName,
        updatedAt: serverTimestamp(),
      });

      // Audit Log
      try {
        await auditLogService.logAction({
          action: "UPDATE",
          module: "SUBJECTS",
          targetName: name || "Subject",
          details: `Updated subject details for "${name}"`,
          currentUser,
        });
      } catch (logErr) {
        console.warn("Audit logging failed silently:", logErr);
      }

      return { success: true, message: "Subject updated successfully." };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async toggleStatus(subject, currentUser = {}) {
    try {
      const newStatus = subject.status === "active" ? "inactive" : "active";
      await updateDoc(doc(db, COLLECTION, subject.id), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });

      try {
        await auditLogService.logAction({
          action: "STATUS_CHANGE",
          module: "SUBJECTS",
          targetName: subject.name,
          details: `Changed status of subject "${subject.name}" to ${newStatus}`,
          currentUser,
        });
      } catch (logErr) {
        console.warn("Audit logging failed silently:", logErr);
      }

      return {
        success: true,
        message: `Subject ${newStatus === "active" ? "activated" : "deactivated"}.`,
      };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async deleteSubject(subject, currentUser = {}) {
    try {
      if (subject.lessonCount > 0) {
        return {
          success: false,
          message: "Cannot delete a subject that contains lessons.",
        };
      }
      await deleteDoc(doc(db, COLLECTION, subject.id));

      try {
        await auditLogService.logAction({
          action: "DELETE",
          module: "SUBJECTS",
          targetName: subject.name,
          details: `Permanently deleted subject "${subject.name}"`,
          currentUser,
        });
      } catch (logErr) {
        console.warn("Audit logging failed silently:", logErr);
      }

      return { success: true, message: "Subject deleted permanently." };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}

export default new SubjectService();

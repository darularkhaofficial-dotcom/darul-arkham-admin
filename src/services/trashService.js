import {
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  increment,
} from "firebase/firestore";

import { db } from "../config/firebaseConfig";
import cloudinaryService from "./cloudinaryService";
import auditLogService from "./auditLogService";

class TrashService {
  constructor() {
    this.collections = ["subjects", "lessons", "media", "notices"];
  }

  async getTrash() {
    try {
      const trash = [];

      for (const collectionName of this.collections) {
        const q = query(
          collection(db, collectionName),
          where("status", "==", "trashed")
        );

        const snapshot = await getDocs(q);

        snapshot.forEach((document) => {
          const data = document.data();

          trash.push({
            id: document.id,
            collection: collectionName,
            name: data.name || data.title || "Untitled",
            status: data.status,
            previousStatus: data.previousStatus || "active",
            deletedAt: data.deletedAt || null,
            publicId: data.publicId || data.audio?.publicId || data.pdf?.publicId || null,
            folder: data.folder || "media",
            audio: data.audio || null,
            pdf: data.pdf || null,
            subjectId: data.subjectId || null,
            raw: data,
          });
        });
      }

      trash.sort((a, b) => {
        const aTime = a.deletedAt?.toMillis?.() || 0;
        const bTime = b.deletedAt?.toMillis?.() || 0;
        return bTime - aTime;
      });

      return trash;
    } catch (error) {
      console.error("[TrashService] Fetch error:", error);
      return [];
    }
  }

  async restore(item, currentUser = {}) {
    try {
      const restoredStatus =
        item.previousStatus || (item.collection === "lessons" ? "published" : "active");

      await updateDoc(doc(db, item.collection, item.id), {
        status: restoredStatus,
        previousStatus: null,
        deletedAt: null,
        updatedAt: serverTimestamp(),
      });

      if (item.collection === "lessons" && item.subjectId) {
        await updateDoc(doc(db, "subjects", item.subjectId), {
          lessonCount: increment(1),
        });
      }

      await auditLogService.logAction({
        action: "RESTORE",
        module: "TRASH",
        targetName: item.name,
        details: `Restored "${item.name}" from trash to collection "${item.collection}"`,
        currentUser,
      });

      return {
        success: true,
        message: `"${item.name}" restored successfully.`,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || "Failed to restore item.",
      };
    }
  }

  async deletePermanently(item, currentUser = {}) {
    try {
      const assetsToDelete = [];

      if (item.publicId) {
        assetsToDelete.push({ publicId: item.publicId, folder: item.folder });
      }
      if (item.audio?.publicId && item.audio.publicId !== item.publicId) {
        assetsToDelete.push({ publicId: item.audio.publicId, folder: item.audio.folder || "lessons/audio" });
      }
      if (item.pdf?.publicId && item.pdf.publicId !== item.publicId) {
        assetsToDelete.push({ publicId: item.pdf.publicId, folder: item.pdf.folder || "notices/pdf" });
      }

      for (const asset of assetsToDelete) {
        await cloudinaryService.deleteFile(asset.publicId, asset.folder);
      }

      await deleteDoc(doc(db, item.collection, item.id));

      await auditLogService.logAction({
        action: "PERMANENT_DELETE",
        module: "TRASH",
        targetName: item.name,
        details: `Permanently deleted "${item.name}" from collection "${item.collection}"`,
        currentUser,
      });

      return {
        success: true,
        message: `"${item.name}" permanently deleted.`,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || "Failed to permanently delete item.",
      };
    }
  }
}

export default new TrashService();

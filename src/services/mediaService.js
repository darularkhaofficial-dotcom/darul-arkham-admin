import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  increment
} from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import cloudinaryService from "./cloudinaryService";
import auditLogService from "./auditLogService";

class MediaService {
  async getMedia() {
    try {
      const q = query(collection(db, "media"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      return snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(item => item.status !== "trashed");
    } catch (error) { 
      console.error("[MediaService] Fetch error:", error);
      return []; 
    }
  }

  async createMedia(data, currentUser = {}) {
    try {
      const userId = currentUser.uid || currentUser.id || "admin";

      const docRef = await addDoc(collection(db, "media"), {
        name: data.name || "Untitled Media",
        url: data.url,
        publicId: data.publicId,
        format: data.format || "unknown",
        bytes: data.bytes || 0,
        resourceType: data.resourceType || "image",
        folder: data.folder || "media",
        source: data.source || "media_page",
        sourceId: data.sourceId || null,
        status: "active",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        deletedAt: null,
        createdBy: userId
      });

      await auditLogService.logAction({
        action: "UPLOAD",
        module: "MEDIA",
        targetName: data.name || "Media File",
        details: `Uploaded media file "${data.name}" (${data.format || "file"})`,
        currentUser,
      });

      return { success: true, id: docRef.id };
    } catch (error) {
      console.error("[MediaService] Create error:", error);
      if (data.publicId) {
        await cloudinaryService.deleteFile(data.publicId, data.folder);
      }
      return { success: false, message: error.message };
    }
  }

  async updateMedia(id, data, currentUser = {}) {
    try {
      await updateDoc(doc(db, "media", id), { 
        ...data, 
        updatedAt: serverTimestamp() 
      });

      await auditLogService.logAction({
        action: "UPDATE",
        module: "MEDIA",
        targetName: data.name || "Media File",
        details: `Updated metadata for media file "${data.name}"`,
        currentUser,
      });

      return { success: true };
    } catch (error) { 
      return { success: false, message: error.message }; 
    }
  }

  async moveToTrash(media, currentUser = {}) {
    try {
      const userId = currentUser.uid || currentUser.id || "admin";

      // 1. Move media entry to trash
      await updateDoc(doc(db, "media", media.id), {
        status: "trashed",
        previousStatus: media.status || "active",
        deletedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        deletedBy: userId
      });

      // 2. If this media belongs to a lesson, move the lesson to trash too
      if (media.source === "lessons" && (media.sourceId || media.publicId)) {
        let lessonDocs = [];

        // Try searching by sourceId first
        if (media.sourceId) {
          const lessonRef = doc(db, "lessons", media.sourceId);
          await updateDoc(lessonRef, {
            status: "trashed",
            previousStatus: "published",
            deletedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            deletedBy: userId,
          }).catch(() => {});
        } else {
          // Fallback query by publicId
          const lessonQ = query(
            collection(db, "lessons"),
            where("audio.publicId", "==", media.publicId)
          );
          const lessonSnap = await getDocs(lessonQ);
          lessonSnap.forEach(async (lDoc) => {
            const lessonData = lDoc.data();
            await updateDoc(doc(db, "lessons", lDoc.id), {
              status: "trashed",
              previousStatus: lessonData.status || "published",
              deletedAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
              deletedBy: userId,
            });

            if (lessonData.subjectId) {
              await updateDoc(doc(db, "subjects", lessonData.subjectId), {
                lessonCount: increment(-1),
              });
            }
          });
        }
      }

      await auditLogService.logAction({
        action: "TRASH",
        module: "MEDIA",
        targetName: media.name,
        details: `Moved media "${media.name}" and associated sources to trash`,
        currentUser,
      });

      return { success: true, message: "Media moved to trash." };
    } catch (error) { 
      return { success: false, message: error.message }; 
    }
  }

  async restore(media, currentUser = {}) {
    try {
      await updateDoc(doc(db, "media", media.id), {
        status: media.previousStatus || "active",
        previousStatus: null,
        deletedAt: null,
        updatedAt: serverTimestamp()
      });

      // Restore linked lesson if applicable
      if (media.source === "lessons" && media.sourceId) {
        await updateDoc(doc(db, "lessons", media.sourceId), {
          status: "published",
          previousStatus: null,
          deletedAt: null,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }

      await auditLogService.logAction({
        action: "RESTORE",
        module: "MEDIA",
        targetName: media.name,
        details: `Restored media file "${media.name}" from trash`,
        currentUser,
      });

      return { success: true, message: "Media restored successfully." };
    } catch (error) { 
      return { success: false, message: error.message }; 
    }
  }

  async deletePermanently(media, currentUser = {}) {
    try {
      if (media.publicId) {
        const result = await cloudinaryService.deleteFile(media.publicId, media.folder);
        if (!result.success) return result;
      }

      // Delete linked lesson permanently if source is lessons
      if (media.source === "lessons" && media.sourceId) {
        await deleteDoc(doc(db, "lessons", media.sourceId)).catch(() => {});
      }

      await deleteDoc(doc(db, "media", media.id));

      await auditLogService.logAction({
        action: "PERMANENT_DELETE",
        module: "MEDIA",
        targetName: media.name,
        details: `Permanently deleted media file "${media.name}"`,
        currentUser,
      });

      return { success: true, message: "Media permanently deleted." };
    } catch (error) { 
      return { success: false, message: error.message }; 
    }
  }
}

export default new MediaService();

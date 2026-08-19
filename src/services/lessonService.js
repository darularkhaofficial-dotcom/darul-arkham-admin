import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  doc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp, 
  increment 
} from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import cloudinaryService from "./cloudinaryService";
import mediaService from "./mediaService";
import auditLogService from "./auditLogService";
import { CLOUDINARY_FOLDERS } from "../config/cloudinary";

class LessonService {
  async getLessons() {
    try {
      const q = query(collection(db, "lessons"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      return snapshot.docs
        .map((item) => ({ id: item.id, ...item.data() }))
        .filter((l) => l.status !== "trashed");
    } catch (error) {
      console.error("Error fetching lessons:", error);
      return [];
    }
  }

  async createLesson(data, currentUser = {}) {
    try {
      const userId = currentUser.uid || currentUser.id || "admin";

      // 1. Create Lesson document
      const docRef = await addDoc(collection(db, "lessons"), {
        ...data,
        status: data.status || "published",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        deletedAt: null,
        createdBy: userId,
      });

      // 2. Create single Media entry linked directly to this lesson
      if (data.audio?.publicId) {
        await mediaService.createMedia(
          {
            name: `${data.title || "Lesson"} (Audio)`,
            url: data.audio.url,
            publicId: data.audio.publicId,
            format: data.audio.format || "mp3",
            bytes: data.audio.bytes || 0,
            resourceType: data.audio.resourceType || "video",
            folder: data.audio.folder || CLOUDINARY_FOLDERS.AUDIO,
            source: "lessons",
            sourceId: docRef.id,
          },
          currentUser
        );
      }

      if (data.subjectId) {
        await updateDoc(doc(db, "subjects", data.subjectId), {
          lessonCount: increment(1),
        });
      }

      await auditLogService.logAction({
        action: "CREATE",
        module: "LESSONS",
        targetName: data.title || "Lesson",
        details: `Created new lesson "${data.title}"`,
        currentUser,
      });

      return { success: true, message: "Lesson created successfully.", id: docRef.id };
    } catch (error) {
      console.error("Error creating lesson:", error);
      if (data.audio?.publicId) {
        await cloudinaryService.deleteFile(data.audio.publicId, CLOUDINARY_FOLDERS.AUDIO);
      }
      return { success: false, message: error.message };
    }
  }

  async updateLesson(id, data, currentUser = {}) {
    try {
      await updateDoc(doc(db, "lessons", id), {
        ...data,
        updatedAt: serverTimestamp(),
      });

      if (data.audio?.publicId) {
        const mediaQ = query(
          collection(db, "media"),
          where("publicId", "==", data.audio.publicId)
        );
        const mediaSnap = await getDocs(mediaQ);
        mediaSnap.forEach(async (mediaDoc) => {
          await updateDoc(doc(db, "media", mediaDoc.id), {
            name: `${data.title || "Lesson"} (Audio)`,
            url: data.audio.url,
            updatedAt: serverTimestamp(),
          });
        });
      }

      await auditLogService.logAction({
        action: "UPDATE",
        module: "LESSONS",
        targetName: data.title || "Lesson",
        details: `Updated lesson details for "${data.title}"`,
        currentUser,
      });

      return { success: true, message: "Lesson updated successfully." };
    } catch (error) {
      console.error("Error updating lesson:", error);
      return { success: false, message: error.message };
    }
  }

  async togglePublish(lesson, currentUser = {}) {
    try {
      const newStatus = lesson.status === "published" ? "draft" : "published";
      await updateDoc(doc(db, "lessons", lesson.id), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });

      await auditLogService.logAction({
        action: "UPDATE_STATUS",
        module: "LESSONS",
        targetName: lesson.title,
        details: `Changed status of lesson "${lesson.title}" to ${newStatus}`,
        currentUser,
      });

      return { success: true, message: `Lesson marked as ${newStatus}.` };
    } catch (error) {
      console.error("Error toggling publish status:", error);
      return { success: false, message: error.message };
    }
  }

  async moveToTrash(lesson, currentUser = {}) {
    try {
      const userId = currentUser.uid || currentUser.id || "admin";

      await updateDoc(doc(db, "lessons", lesson.id), {
        status: "trashed",
        previousStatus: lesson.status,
        deletedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        deletedBy: userId,
      });

      if (lesson.audio?.publicId) {
        const mediaQ = query(
          collection(db, "media"),
          where("publicId", "==", lesson.audio.publicId)
        );
        const mediaSnap = await getDocs(mediaQ);
        mediaSnap.forEach(async (mediaDoc) => {
          await updateDoc(doc(db, "media", mediaDoc.id), {
            status: "trashed",
            previousStatus: mediaDoc.data().status || "active",
            deletedAt: serverTimestamp(),
            deletedBy: userId,
          });
        });
      }

      if (lesson.subjectId) {
        await updateDoc(doc(db, "subjects", lesson.subjectId), {
          lessonCount: increment(-1),
        });
      }

      await auditLogService.logAction({
        action: "TRASH",
        module: "LESSONS",
        targetName: lesson.title,
        details: `Moved lesson "${lesson.title}" and associated media to trash`,
        currentUser,
      });

      return { success: true, message: "Lesson moved to trash." };
    } catch (error) {
      console.error("Error moving lesson to trash:", error);
      return { success: false, message: error.message };
    }
  }

  async restoreLesson(lesson, currentUser = {}) {
    try {
      await updateDoc(doc(db, "lessons", lesson.id), {
        status: lesson.previousStatus || "published",
        previousStatus: null,
        deletedAt: null,
        updatedAt: serverTimestamp(),
      });

      if (lesson.audio?.publicId) {
        const mediaQ = query(
          collection(db, "media"),
          where("publicId", "==", lesson.audio.publicId)
        );
        const mediaSnap = await getDocs(mediaQ);
        mediaSnap.forEach(async (mediaDoc) => {
          await updateDoc(doc(db, "media", mediaDoc.id), {
            status: mediaDoc.data().previousStatus || "active",
            previousStatus: null,
            deletedAt: null,
          });
        });
      }

      if (lesson.subjectId) {
        await updateDoc(doc(db, "subjects", lesson.subjectId), {
          lessonCount: increment(1),
        });
      }

      await auditLogService.logAction({
        action: "RESTORE",
        module: "LESSONS",
        targetName: lesson.title,
        details: `Restored lesson "${lesson.title}" from trash`,
        currentUser,
      });

      return { success: true, message: "Lesson restored." };
    } catch (error) {
      console.error("Error restoring lesson:", error);
      return { success: false, message: error.message };
    }
  }

  async deletePermanently(lesson, currentUser = {}) {
    try {
      if (lesson.audio?.publicId) {
        await cloudinaryService.deleteFile(lesson.audio.publicId, CLOUDINARY_FOLDERS.AUDIO);

        const mediaQ = query(
          collection(db, "media"),
          where("publicId", "==", lesson.audio.publicId)
        );
        const mediaSnap = await getDocs(mediaQ);
        mediaSnap.forEach(async (mediaDoc) => {
          await deleteDoc(doc(db, "media", mediaDoc.id));
        });
      }

      if (lesson.status !== "trashed" && lesson.subjectId) {
        await updateDoc(doc(db, "subjects", lesson.subjectId), {
          lessonCount: increment(-1),
        });
      }

      await deleteDoc(doc(db, "lessons", lesson.id));

      await auditLogService.logAction({
        action: "PERMANENT_DELETE",
        module: "LESSONS",
        targetName: lesson.title,
        details: `Permanently deleted lesson "${lesson.title}" and assets`,
        currentUser,
      });

      return { success: true, message: "Lesson permanently deleted." };
    } catch (error) {
      console.error("Error permanently deleting lesson:", error);
      return { success: false, message: error.message };
    }
  }
}

export default new LessonService();

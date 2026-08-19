import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  doc, 
  deleteDoc, 
  query, 
  orderBy, 
  serverTimestamp 
} from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import cloudinaryService from "./cloudinaryService";

class NoticeService {
  async getNotices() {
    try {
      const q = query(collection(db, "notices"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      return snapshot.docs
        .map(item => ({ id: item.id, ...item.data() }))
        .filter(n => n.status !== "trashed");
    } catch (error) {
      return [];
    }
  }

  async createNotice(data, userId = "admin") {
    try {
      await addDoc(collection(db, "notices"), {
        title: data.title,
        content: data.content,
        pdf: data.pdf || null,
        status: "active",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        deletedAt: null,
        createdBy: userId
      });

      return { success: true, message: "Notice created successfully." };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async updateNotice(id, data) {
    try {
      await updateDoc(doc(db, "notices", id), { ...data, updatedAt: serverTimestamp() });
      return { success: true, message: "Notice updated successfully." };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async moveToTrash(notice, userId = "admin") {
    try {
      await updateDoc(doc(db, "notices", notice.id), {
        status: "trashed",
        previousStatus: notice.status,
        deletedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        deletedBy: userId
      });
      return { success: true, message: "Notice moved to trash." };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async deletePermanently(notice) {
    try {
      if (notice.pdf?.publicId) {
        await cloudinaryService.deleteFile(notice.pdf.publicId, notice.pdf.folder || "notices/pdf");
      }
      await deleteDoc(doc(db, "notices", notice.id));
      return { success: true, message: "Notice permanently deleted." };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}

export default new NoticeService();

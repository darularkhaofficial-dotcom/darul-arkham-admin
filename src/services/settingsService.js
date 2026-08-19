import {
  doc,
  getDoc,
  updateDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import auditLogService from "./auditLogService";

const COLLECTION = "settings";
const DOCUMENT = "system";

class SettingsService {
  getDocRef() {
    return doc(db, COLLECTION, DOCUMENT);
  }

  getDefaultSettings() {
    return {
      general: {
        siteName: "Darul-Arkham",
        organizationName: "Darul Arkham Institute",
        timezone: "Africa/Lagos",
        maintenanceMode: false,
      },
      subjects: {
        defaultStatus: "active",
        allowDuplicateNames: false,
        requireDescription: false,
      },
      lessons: {
        defaultStatus: "published",
        allowAudioReplacement: true,
        maxAudioSizeMB: 100,
      },
      media: {
        maxImageSizeMB: 10,
        maxAudioSizeMB: 100,
        maxPdfSizeMB: 50,
      },
      administrators: {
        sessionTimeoutMinutes: 60,
        requireStrongPassword: true,
      },
      auditLogs: {
        enabled: true,
        retainDays: 90,
      },
      trash: {
        enabled: true,
        autoDelete: true,
        deleteAfterDays: 7,
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
  }

  async getSettings() {
    try {
      const snapshot = await getDoc(this.getDocRef());

      if (!snapshot.exists()) {
        const defaults = this.getDefaultSettings();
        await setDoc(this.getDocRef(), defaults);
        return defaults;
      }

      return {
        ...this.getDefaultSettings(),
        ...snapshot.data(),
      };
    } catch (error) {
      console.error("[SettingsService] Read failed:", error);
      return this.getDefaultSettings();
    }
  }

  async saveSettings(settings, user = {}) {
    try {
      await setDoc(
        this.getDocRef(),
        {
          ...settings,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await auditLogService.logAction({
        action: "UPDATE",
        module: "SETTINGS",
        targetName: "System Settings",
        details: "Full system configuration updated.",
        userName: user.name || "System Admin",
        userEmail: user.email || "admin@darularkham.com",
      });

      return { success: true, message: "Settings saved successfully." };
    } catch (error) {
      console.error("[SettingsService] Write failed:", error);
      return {
        success: false,
        message: error.message || "Failed to save settings.",
      };
    }
  }

  async updateSection(sectionKey, sectionData, user = {}) {
    try {
      await updateDoc(this.getDocRef(), {
        [sectionKey]: sectionData,
        updatedAt: serverTimestamp(),
      });

      await auditLogService.logAction({
        action: "UPDATE",
        module: "SETTINGS",
        targetName: `${sectionKey.toUpperCase()} Settings`,
        details: `Updated settings section: ${sectionKey}`,
        userName: user.name || "System Admin",
        userEmail: user.email || "admin@darularkham.com",
      });

      return { success: true, message: `${sectionKey} settings updated successfully.` };
    } catch (error) {
      console.error(`[SettingsService] Update section [${sectionKey}] failed:`, error);
      return {
        success: false,
        message: error.message || "Failed to update section settings.",
      };
    }
  }

  async getSection(sectionKey) {
    const settings = await this.getSettings();
    return settings[sectionKey] || {};
  }
}

export default new SettingsService();

import { DEFAULT_CONFIG, CLOUDINARY_RESOURCE_TYPES, UPLOAD_STATUS, CLOUDINARY_FOLDERS } from "../config/cloudinary";
import mediaService from "./mediaService";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

class CloudinaryService {
  constructor() {
    this.activeUpload = null;
    this.config = DEFAULT_CONFIG;
  }

  cancelUpload(onCancel) {
    if (this.activeUpload) {
      this.activeUpload.abort();
      this.activeUpload = null;
      onCancel?.({ visible: false });
    }
  }

  getResourceType(folder = "") {
    const normalized = String(folder).toLowerCase();
    if (normalized.includes("audio") || normalized.includes("video")) {
      return CLOUDINARY_RESOURCE_TYPES?.VIDEO || "video";
    }
    if (normalized.includes("pdf")) {
      return CLOUDINARY_RESOURCE_TYPES?.IMAGE || "image";
    }
    if (normalized.includes("doc") || normalized.includes("raw")) {
      return CLOUDINARY_RESOURCE_TYPES?.RAW || "raw";
    }
    return CLOUDINARY_RESOURCE_TYPES?.IMAGE || "image";
  }

  formatBytes(bytes) {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  formatTime(seconds) {
    if (!seconds || !isFinite(seconds) || seconds < 0) return "--";
    if (seconds < 60) return `${Math.ceil(seconds)}s`;
    const mins = Math.floor(seconds / 60);
    const secs = Math.ceil(seconds % 60);
    return `${mins}m ${secs}s`;
  }

  uploadAudio(file, callbacks, options) { 
    return this.uploadFile(file, { folder: CLOUDINARY_FOLDERS.AUDIO, ...callbacks }, options); 
  }

  uploadImage(file, callbacks, options) { 
    return this.uploadFile(file, { folder: CLOUDINARY_FOLDERS.IMAGE, ...callbacks }, options); 
  }

  uploadPdf(file, callbacks, options) { 
    return this.uploadFile(file, { folder: CLOUDINARY_FOLDERS.PDF, ...callbacks }, options); 
  }

  uploadFile(file, { folder, onProgress, onSuccess, onError, onCancel }, options = {}) {
    if (this.activeUpload) {
      const err = { success: false, message: "Another upload is currently in progress." };
      onError?.(err);
      return { promise: Promise.resolve(err), cancel: () => {} };
    }

    const promise = new Promise(async (resolve) => {
      if (!file) {
        const err = { success: false, message: "No file selected." };
        onError?.(err); 
        return resolve(err);
      }

      const customMaxMB = options.maxSizeMB;
      const folderConfig = this.config?.[folder];
      const maxSizeBytes = customMaxMB ? customMaxMB * 1024 * 1024 : folderConfig?.maxSize;

      if (maxSizeBytes && file.size > maxSizeBytes) {
        const limitStr = customMaxMB ? `${customMaxMB} MB` : this.formatBytes(folderConfig.maxSize);
        const err = { success: false, message: `File exceeds maximum allowed size of ${limitStr}.` };
        onError?.(err); 
        return resolve(err);
      }

      const sig = await this.getUploadSignature(folder);
      if (!sig.success) { 
        onError?.(sig); 
        return resolve(sig); 
      }

      const { cloudName, apiKey, timestamp, signature } = sig.data;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", timestamp);
      formData.append("signature", signature);
      formData.append("folder", folder);

      const xhr = new XMLHttpRequest();
      this.activeUpload = xhr;

      const startTime = Date.now();
      let lastLoaded = 0;
      let lastTime = startTime;

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const currentTime = Date.now();
          const timeDiff = (currentTime - lastTime) / 1000;
          const loadedDiff = e.loaded - lastLoaded;

          const speedBps = timeDiff > 0 ? loadedDiff / timeDiff : 0;
          const remainingBytes = e.total - e.loaded;
          const estimatedSecondsRemaining = speedBps > 0 ? remainingBytes / speedBps : 0;

          if (timeDiff >= 0.3 || e.loaded === e.total) {
            lastTime = currentTime;
            lastLoaded = e.loaded;
          }

          onProgress?.({
            visible: true,
            status: UPLOAD_STATUS.UPLOADING,
            percentage: Math.round((e.loaded / e.total) * 100),
            loaded: e.loaded,
            total: e.total,
            formattedLoaded: this.formatBytes(e.loaded),
            formattedTotal: this.formatBytes(e.total),
            speed: `${this.formatBytes(speedBps)}/s`,
            remainingTime: this.formatTime(estimatedSecondsRemaining),
            fileName: file.name
          });
        }
      };

      xhr.onload = async () => {
        this.activeUpload = null;

        if (xhr.status === 200) {
          const res = JSON.parse(xhr.responseText);
          let fileUrl = res.secure_url;

          if (fileUrl.includes("/fl_attachment/")) {
            fileUrl = fileUrl.replace("/fl_attachment/", "/");
          }

          if ((res.format === "pdf" || folder.includes("pdf")) && !fileUrl.toLowerCase().endsWith(".pdf")) {
            fileUrl = `${fileUrl}.pdf`;
          }

          const fileData = { 
            name: file.name,
            url: fileUrl, 
            publicId: res.public_id, 
            format: res.format || "pdf", 
            bytes: res.bytes, 
            duration: res.duration || 0, 
            resourceType: res.resource_type,
            folder: folder,
            originalName: file.name
          };

          if (!options.skipMediaSync) {
            const syncResult = await mediaService.createMedia({
              name: fileData.name,
              url: fileData.url,
              publicId: fileData.publicId,
              format: fileData.format,
              bytes: fileData.bytes,
              resourceType: fileData.resourceType,
              folder: fileData.folder,
              source: options.source || "general_upload",
              sourceId: options.sourceId || null
            }, options.userId || "admin");

            if (!syncResult.success) {
              await this.deleteFile(fileData.publicId, folder);
              const errMsg = `Upload aborted: Could not save entry to Media Library (${syncResult.message})`;
              onError?.({ success: false, message: errMsg, upload: { visible: false } });
              return resolve({ success: false, message: errMsg });
            }
          }

          onSuccess?.({ success: true, data: fileData, upload: { visible: false } });
          resolve({ success: true, data: fileData });

        } else {
          let cloudErr = "Upload failed.";
          try {
            const errRes = JSON.parse(xhr.responseText);
            cloudErr = errRes.error?.message || cloudErr;
          } catch (e) {
            console.error("[CloudinaryService] Error response:", xhr.responseText);
          }

          onError?.({ success: false, message: `Cloudinary Error: ${cloudErr}`, upload: { visible: false } });
          resolve({ success: false, message: `Cloudinary Error: ${cloudErr}` });
        }
      };

      xhr.onabort = () => { 
        this.activeUpload = null; 
        onCancel?.({ visible: false }); 
        resolve({ success: false, message: "Upload was cancelled." }); 
      };
      
      xhr.onerror = () => { 
        this.activeUpload = null; 
        onError?.({ success: false, message: "Network connection error.", upload: { visible: false } }); 
        resolve({ success: false, message: "Network connection error." }); 
      };

      const targetEndpoint = this.getResourceType(folder);
      xhr.open("POST", `https://api.cloudinary.com/v1_1/${cloudName}/${targetEndpoint}/upload`);
      xhr.send(formData);
    });

    return { promise, cancel: () => this.cancelUpload(onCancel) };
  }

  async getUploadSignature(folder) {
    try {
      const res = await fetch(`${API_URL}/api/cloudinary/signature`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder }),
      });

      if (!res.ok) throw new Error(`Server returned status code ${res.status}`);
      return await res.json();
    } catch (error) { 
      return { success: false, message: "Signature request failed. Ensure backend server is running." }; 
    }
  }

  async deleteFile(publicId, folder) {
    try {
      const res = await fetch(`${API_URL}/api/cloudinary/file`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          publicId, 
          folder,
          resourceType: this.getResourceType(folder) 
        }),
      });
      return await res.json();
    } catch (error) { 
      return { success: false, message: "Delete operation failed." }; 
    }
  }
}

export default new CloudinaryService();

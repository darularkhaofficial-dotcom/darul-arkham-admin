// Cloudinary folder constants
export const CLOUDINARY_FOLDERS = {
  AUDIO: "darul-arkham/audio",
  PDF: "darul-arkham/pdfs",
  IMAGE: "darul-arkham/images",
  AVATAR: "darul-arkham/avatars",
};

// Cloudinary resource types
export const CLOUDINARY_RESOURCE_TYPES = {
  AUTO: "auto",
  IMAGE: "image",
  VIDEO: "video",
  RAW: "raw",
};

// Upload status
export const UPLOAD_STATUS = {
  UPLOADING: "uploading",
  SUCCESS: "success",
  CANCELLED: "cancelled",
  ERROR: "error",
};

// --- Configuration Constants ---
export const MAX_UPLOAD_SIZE = {
  AUDIO: 100 * 1024 * 1024, // 100MB
  IMAGE: 10 * 1024 * 1024,  // 10MB
  PDF: 25 * 1024 * 1024,    // 25MB
  AVATAR: 2 * 1024 * 1024,  // 2MB
};

export const ALLOWED_AUDIO_TYPES = [
  "audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", 
  "audio/aac", "audio/mp4", "audio/webm", "audio/ogg", "audio/flac"
];

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ALLOWED_PDF_TYPES = ["application/pdf"];

// Default configuration
export const DEFAULT_CONFIG = {
  [CLOUDINARY_FOLDERS.AUDIO]: {
    allowedTypes: ALLOWED_AUDIO_TYPES,
    maxSize: MAX_UPLOAD_SIZE.AUDIO,
  },
  [CLOUDINARY_FOLDERS.IMAGE]: {
    allowedTypes: ALLOWED_IMAGE_TYPES,
    maxSize: MAX_UPLOAD_SIZE.IMAGE,
  },
  [CLOUDINARY_FOLDERS.PDF]: {
    allowedTypes: ALLOWED_PDF_TYPES,
    maxSize: MAX_UPLOAD_SIZE.PDF,
  },
  [CLOUDINARY_FOLDERS.AVATAR]: {
    allowedTypes: ALLOWED_IMAGE_TYPES,
    maxSize: MAX_UPLOAD_SIZE.AVATAR,
  },
};

export const PERMISSIONS = {
  DASHBOARD: {
    VIEW: "dashboard.view",
  },

  SUBJECTS: {
    VIEW: "subjects.view",
    CREATE: "subjects.create",
    EDIT: "subjects.edit",
    DELETE: "subjects.delete",
  },

  LESSONS: {
    VIEW: "lessons.view",
    CREATE: "lessons.create",
    EDIT: "lessons.edit",
    DELETE: "lessons.delete",
    PUBLISH: "lessons.publish",
  },

  MEDIA: {
    VIEW: "media.view",
    UPLOAD: "media.upload",
    EDIT: "media.edit",
    DELETE: "media.delete",
  },

  ADMINS: {
    VIEW: "admins.view",
    CREATE: "admins.create",
    EDIT: "admins.edit",
    DELETE: "admins.delete",
    MANAGE_ROLES: "admins.manage_roles",
  },

  AUDIT: {
    VIEW: "audit.view",
  },

  SETTINGS: {
    VIEW: "settings.view",
    EDIT: "settings.edit",
  },

  TRASH: {
    VIEW: "trash.view",
    RESTORE: "trash.restore",
    PURGE: "trash.purge",
  },
};

export const PERMISSION_GROUPS = [
  {
    category: "Dashboard",
    permissions: [
      { key: PERMISSIONS.DASHBOARD.VIEW, label: "View Dashboard" },
    ],
  },
  {
    category: "Subjects Management",
    permissions: [
      { key: PERMISSIONS.SUBJECTS.VIEW, label: "View Subjects" },
      { key: PERMISSIONS.SUBJECTS.CREATE, label: "Create Subjects" },
      { key: PERMISSIONS.SUBJECTS.EDIT, label: "Edit Subjects" },
      { key: PERMISSIONS.SUBJECTS.DELETE, label: "Delete Subjects" },
    ],
  },
  {
    category: "Lessons Management",
    permissions: [
      { key: PERMISSIONS.LESSONS.VIEW, label: "View Lessons" },
      { key: PERMISSIONS.LESSONS.CREATE, label: "Create Lessons" },
      { key: PERMISSIONS.LESSONS.EDIT, label: "Edit Lessons" },
      { key: PERMISSIONS.LESSONS.DELETE, label: "Delete Lessons" },
      { key: PERMISSIONS.LESSONS.PUBLISH, label: "Publish / Unpublish Lessons" },
    ],
  },
  {
    category: "Media Library",
    permissions: [
      { key: PERMISSIONS.MEDIA.VIEW, label: "View Media" },
      { key: PERMISSIONS.MEDIA.UPLOAD, label: "Upload Media" },
      { key: PERMISSIONS.MEDIA.EDIT, label: "Edit Media" },
      { key: PERMISSIONS.MEDIA.DELETE, label: "Delete Media" },
    ],
  },
  {
    category: "Administrators",
    permissions: [
      { key: PERMISSIONS.ADMINS.VIEW, label: "View Administrators" },
      { key: PERMISSIONS.ADMINS.CREATE, label: "Create Administrators" },
      { key: PERMISSIONS.ADMINS.EDIT, label: "Edit Administrators" },
      { key: PERMISSIONS.ADMINS.DELETE, label: "Delete Administrators" },
      { key: PERMISSIONS.ADMINS.MANAGE_ROLES, label: "Manage Roles" },
    ],
  },
  {
    category: "Audit Logs",
    permissions: [
      { key: PERMISSIONS.AUDIT.VIEW, label: "View Audit Logs" },
    ],
  },
  {
    category: "System Settings",
    permissions: [
      { key: PERMISSIONS.SETTINGS.VIEW, label: "View Settings" },
      { key: PERMISSIONS.SETTINGS.EDIT, label: "Modify Settings" },
    ],
  },
  {
    category: "Trash Management",
    permissions: [
      { key: PERMISSIONS.TRASH.VIEW, label: "View Trash" },
      { key: PERMISSIONS.TRASH.RESTORE, label: "Restore Items" },
      { key: PERMISSIONS.TRASH.PURGE, label: "Permanent Purge" },
    ],
  },
];

const ALL_PERMISSIONS = Object.values(PERMISSIONS).flatMap((group) =>
  Object.values(group)
);

// If standard admins should NOT view audit logs, omit PERMISSIONS.AUDIT.VIEW here
const ADMIN_PERMISSIONS = [
  PERMISSIONS.DASHBOARD.VIEW,
  
  PERMISSIONS.SUBJECTS.VIEW,
  PERMISSIONS.SUBJECTS.CREATE,
  PERMISSIONS.SUBJECTS.EDIT,
  PERMISSIONS.SUBJECTS.DELETE,
  
  PERMISSIONS.LESSONS.VIEW,
  PERMISSIONS.LESSONS.CREATE,
  PERMISSIONS.LESSONS.EDIT,
  PERMISSIONS.LESSONS.DELETE,
  PERMISSIONS.LESSONS.PUBLISH,
  
  PERMISSIONS.MEDIA.VIEW,
  PERMISSIONS.MEDIA.UPLOAD,
  PERMISSIONS.MEDIA.EDIT,
  PERMISSIONS.MEDIA.DELETE,
  
  PERMISSIONS.ADMINS.VIEW,
  PERMISSIONS.ADMINS.CREATE,
  PERMISSIONS.ADMINS.EDIT,
  
  PERMISSIONS.SETTINGS.VIEW,
  
  PERMISSIONS.TRASH.VIEW,
  PERMISSIONS.TRASH.RESTORE,
];

const EDITOR_PERMISSIONS = [
  PERMISSIONS.DASHBOARD.VIEW,
  PERMISSIONS.SUBJECTS.VIEW,
  PERMISSIONS.SUBJECTS.CREATE,
  PERMISSIONS.SUBJECTS.EDIT,
  PERMISSIONS.LESSONS.VIEW,
  PERMISSIONS.LESSONS.CREATE,
  PERMISSIONS.LESSONS.EDIT,
  PERMISSIONS.LESSONS.PUBLISH,
  PERMISSIONS.MEDIA.VIEW,
  PERMISSIONS.MEDIA.UPLOAD,
  PERMISSIONS.MEDIA.EDIT,
  PERMISSIONS.TRASH.VIEW,
  PERMISSIONS.TRASH.RESTORE,
];

const VIEWER_PERMISSIONS = [
  PERMISSIONS.DASHBOARD.VIEW,
  PERMISSIONS.SUBJECTS.VIEW,
  PERMISSIONS.LESSONS.VIEW,
  PERMISSIONS.MEDIA.VIEW,
];

export const getRolePermissions = (role) => {
  switch (role) {
    case "owner":
      return ALL_PERMISSIONS;

    case "admin":
      return ADMIN_PERMISSIONS;

    case "editor":
      return EDITOR_PERMISSIONS;

    case "viewer":
      return VIEWER_PERMISSIONS;

    default:
      return [];
  }
};

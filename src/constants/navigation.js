import {
  FiHome,
  FiBook,
  FiLayers,
  FiImage,
  FiUsers,
  FiClipboard,
  FiTrash2,
  FiSettings,
  FiLogOut,
} from "react-icons/fi";

export default [
  {
    section: "Main",
    items: [
      {
        id: "dashboard",
        title: "Dashboard",
        icon: FiHome,
        path: "/dashboard",
      },

      {
        id: "subjects",
        title: "Subjects",
        icon: FiBook,
        path: "/subjects",
        permission: "subjects.view",
      },

      {
        id: "lessons",
        title: "Lessons",
        icon: FiLayers,
        path: "/lessons",
        permission: "lessons.view",
      },

      {
        id: "media",
        title: "Media",
        icon: FiImage,
        path: "/media",
        permission: "media.view",
      },
    ],
  },

  {
    section: "Administration",
    items: [
      {
        id: "admins",
        title: "Administrators",
        icon: FiUsers,
        path: "/administrators",
        permission: "admins.view",
      },

      {
        id: "audit",
        title: "Audit Logs",
        icon: FiClipboard,
        path: "/audit",
        permission: "audit.view",
      },

      {
        id: "trash",
        title: "Trash",
        icon: FiTrash2,
        path: "/trash",
        permission: "trash.view",
      },

      {
        id: "settings",
        title: "Settings",
        icon: FiSettings,
        path: "/settings",
        permission: "settings.view",
      },
    ],
  },

  {
    section: "Account",
    items: [
      {
        id: "logout",
        title: "Logout",
        icon: FiLogOut,
      },
    ],
  },
];
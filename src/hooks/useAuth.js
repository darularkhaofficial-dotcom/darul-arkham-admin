import { useContext, createContext } from "react";

// Assuming AuthContext is initialized in your App wrapper
const AuthContext = createContext({
  currentUser: {
    name: "Admin User",
    role: "Admin",
    permissions: [
      "admin:read", "admin:create", "admin:update", "admin:delete",
      "lesson:read", "lesson:create", "lesson:update", "lesson:publish", "lesson:delete",
      "subject:read", "subject:create", "subject:update", "subject:delete",
      "media:read", "media:upload", "media:delete",
      "trash:read", "trash:restore", "trash:purge"
    ]
  }
});

export const useAuth = () => useContext(AuthContext);

import React, { useState, useRef, useEffect } from "react";
import { FiUser, FiLock, FiLogOut, FiMoon, FiSun } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import ProfileModal from "../ProfileModal";
import ChangePasswordModal from "../ChangePasswordModal";
import styles from "./UserMenu.module.css";

const UserMenu = () => {
  const navigate = useNavigate();
  const { admin, logout } = useAuth() || {};
  const { theme, toggleTheme } = useTheme() || {};

  const [open, setOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      if (typeof logout === "function") {
        await logout();
      }
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const initials =
    admin?.name
      ?.split(" ")
      .map((name) => name[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "A";

  return (
    <>
      <div className={styles.container} ref={menuRef}>
        <button className={styles.trigger} onClick={() => setOpen(!open)}>
          {initials}
        </button>

        {open && (
          <div className={styles.dropdown}>
            <div className={styles.header}>
              <div className={styles.name}>{admin?.name || "Administrator"}</div>
              <div className={styles.role}>
                {admin?.role?.replace("_", " ")?.toUpperCase() || "ADMIN"}
              </div>
            </div>

            <div className={styles.menu}>
              <button
                className={styles.item}
                onClick={() => {
                  setOpen(false);
                  setShowProfile(true);
                }}
              >
                <span className={styles.icon}>
                  <FiUser />
                </span>
                My Profile
              </button>

              <button
                className={styles.item}
                onClick={() => {
                  setOpen(false);
                  setShowPassword(true);
                }}
              >
                <span className={styles.icon}>
                  <FiLock />
                </span>
                Change Password
              </button>

              <button className={styles.item} onClick={toggleTheme}>
                <div className={styles.itemLeft}>
                  <span className={styles.icon}>
                    {theme === "dark" ? <FiSun /> : <FiMoon />}
                  </span>
                  <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
                </div>

                <div className={`${styles.switch} ${theme === "dark" ? styles.active : ""}`}>
                  <span />
                </div>
              </button>

              <div className={styles.divider} />

              <button className={`${styles.item} ${styles.logout}`} onClick={handleLogout}>
                <span className={styles.icon}>
                  <FiLogOut />
                </span>
                Logout
              </button>
            </div>
          </div>
        )}
      </div>

      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        onOpenChangePassword={() => setShowPassword(true)}
      />

      <ChangePasswordModal
        isOpen={showPassword}
        onClose={() => setShowPassword(false)}
      />
    </>
  );
};

export default UserMenu;

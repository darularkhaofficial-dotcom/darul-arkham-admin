import {
  FiMenu,
  FiChevronsLeft,
  FiChevronsRight,
} from "react-icons/fi";

import { useAuth } from "../../context/AuthContext";
import { useUI } from "../../context/UIContext";

import SearchBar from "../../components/SearchBar";
import NotificationBell from "../../components/NotificationBell";
import UserMenu from "../../components/UserMenu";

import styles from "./Header.module.css";

const Header = () => {
  const { admin } = useAuth();

  const {
    sidebarCollapsed,
    toggleSidebar,
    openMobileSidebar,
  } = useUI();

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button
          className={styles.mobileMenu}
          onClick={openMobileSidebar}
          aria-label="Open sidebar"
        >
          <FiMenu size={22} />
        </button>

        <button
          className={styles.collapseButton}
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
        >
          {sidebarCollapsed ? (
            <FiChevronsRight size={20} />
          ) : (
            <FiChevronsLeft size={20} />
          )}
        </button>

        <div className={styles.title}>
          <h2>Dashboard</h2>

          <span>
            Welcome back
            {admin?.name
              ? `, ${admin.name}`
              : ""}
          </span>
        </div>
      </div>

      <div className={styles.center}>
        <SearchBar />
      </div>

      <div className={styles.right}>
        <NotificationBell />
        <UserMenu />
      </div>
    </header>
  );
};

export default Header;
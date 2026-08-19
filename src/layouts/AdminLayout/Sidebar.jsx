import { Fragment } from "react";
import { useNavigate } from "react-router-dom";

import navigation from "../../constants/navigation";

import { useAuth } from "../../context/AuthContext";
import { useUI } from "../../context/UIContext";

import Logo from "../../components/Logo";
import SidebarItem from "./SidebarItem";

import styles from "./Sidebar.module.css";

const Sidebar = () => {
  const navigate = useNavigate();

  const {
    admin,
    logout,
    hasPermission,
  } = useAuth();

  const {
    sidebarCollapsed,
    mobileSidebarOpen,
    closeMobileSidebar,
  } = useUI();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const sections = navigation
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => {
          if (item.id === "logout") {
            return true;
          }

          if (!item.permission) {
            return true;
          }

          return hasPermission(
            item.permission
          );
        }
      ),
    }))
    .filter(
      (section) =>
        section.items.length > 0
    );

  return (
    <aside
      className={`
        ${styles.sidebar}
        ${
          sidebarCollapsed
            ? styles.collapsed
            : ""
        }
        ${
          mobileSidebarOpen
            ? styles.mobileOpen
            : ""
        }
      `}
    >
      <div className={styles.logo}>
        <Logo />
      </div>

      <nav className={styles.navigation}>
        {sections.map((section) => (
          <Fragment key={section.section}>
            {!sidebarCollapsed && (
              <p
                className={
                  styles.sectionTitle
                }
              >
                {section.section}
              </p>
            )}

            {section.items.map(
              (item) => {
                if (
                  item.id === "logout"
                ) {
                  return (
                    <button
                      key={
                        item.id
                      }
                      type="button"
                      className={
                        styles.logoutButton
                      }
                      onClick={
                        handleLogout
                      }
                    >
                      <span
                        className={
                          styles.icon
                        }
                      >
                        <item.icon
                          size={20}
                        />
                      </span>

                      {!sidebarCollapsed && (
                        <span
                          className={
                            styles.label
                          }
                        >
                          {
                            item.title
                          }
                        </span>
                      )}
                    </button>
                  );
                }

                return (
                  <SidebarItem
                    key={item.id}
                    item={item}
                    onClick={
                      closeMobileSidebar
                    }
                  />
                );
              }
            )}
          </Fragment>
        ))}
      </nav>

      <div className={styles.footer}>
        {!sidebarCollapsed && (
          <>
            <strong>
              {admin?.name ||
                "Administrator"}
            </strong>

            <small>
              {admin?.role
                ?.replace(
                  "_",
                  " "
                )
                ?.toUpperCase() ||
                "ADMIN"}
            </small>
          </>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
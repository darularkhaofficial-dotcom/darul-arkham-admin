import {
  NavLink,
} from "react-router-dom";

import { useUI } from "../../context/UIContext";

import styles from "./Sidebar.module.css";

const SidebarItem = ({
  item,
  onClick,
}) => {
  const {
    sidebarCollapsed,
  } = useUI();

  return (
    <NavLink
      to={item.path}
      onClick={onClick}
      className={({ isActive }) =>
        `
        ${styles.item}
        ${
          isActive
            ? styles.active
            : ""
        }
      `
      }
    >
      <span className={styles.icon}>
        <item.icon size={20} />
      </span>

      {!sidebarCollapsed && (
        <span className={styles.label}>
          {item.title}
        </span>
      )}
    </NavLink>
  );
};

export default SidebarItem;
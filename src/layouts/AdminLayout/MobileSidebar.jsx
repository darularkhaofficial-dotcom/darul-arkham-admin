import { useUI } from "../../context/UIContext";
import Sidebar from "./Sidebar";

import styles from "./MobileSidebar.module.css";

const MobileSidebar = () => {
  const {
    mobileSidebarOpen,
  } = useUI();

  if (!mobileSidebarOpen) {
    return null;
  }

  return (
    <div className={styles.mobile}>
      <Sidebar />
    </div>
  );
};

export default MobileSidebar;
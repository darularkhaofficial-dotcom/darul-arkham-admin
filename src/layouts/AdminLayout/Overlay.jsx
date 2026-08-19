import { useUI } from "../../context/UIContext";
import styles from "./Overlay.module.css";

const Overlay = () => {
  const {
    mobileSidebarOpen,
    closeMobileSidebar,
  } = useUI();

  if (!mobileSidebarOpen) {
    return null;
  }

  return (
    <div
      className={styles.overlay}
      onClick={closeMobileSidebar}
    />
  );
};

export default Overlay;
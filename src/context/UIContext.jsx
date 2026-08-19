import {
  createContext,
  useContext,
  useState,
} from "react";

const UIContext = createContext();

export const UIProvider = ({
  children,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] =
    useState(false);

  const [mobileSidebarOpen, setMobileSidebarOpen] =
    useState(false);

  const [theme, setTheme] =
    useState("dark");

  const [globalLoading, setGlobalLoading] =
    useState(false);

  const [modal, setModal] =
    useState({
      open: false,
      component: null,
      props: {},
    });

  /**
   * Sidebar
   */
  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => !prev);
  };

  const openMobileSidebar = () => {
    setMobileSidebarOpen(true);
  };

  const closeMobileSidebar = () => {
    setMobileSidebarOpen(false);
  };

  /**
   * Theme
   */
  const toggleTheme = () => {
    setTheme((prev) =>
      prev === "dark"
        ? "light"
        : "dark"
    );
  };

  /**
   * Global Modal
   */
  const openModal = (
    component,
    props = {}
  ) => {
    setModal({
      open: true,
      component,
      props,
    });
  };

  const closeModal = () => {
    setModal({
      open: false,
      component: null,
      props: {},
    });
  };

  const value = {
    sidebarCollapsed,
    mobileSidebarOpen,

    theme,

    globalLoading,
    setGlobalLoading,

    modal,

    toggleSidebar,
    openMobileSidebar,
    closeMobileSidebar,

    toggleTheme,

    openModal,
    closeModal,
  };

  return (
    <UIContext.Provider
      value={value}
    >
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () =>
  useContext(UIContext);
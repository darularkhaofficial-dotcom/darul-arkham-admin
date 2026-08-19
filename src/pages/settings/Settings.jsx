import { useState, useEffect } from "react";
import {
  FiSettings,
  FiBook,
  FiFileText,
  FiImage,
  FiUsers,
  FiClipboard,
  FiTrash2,
  FiLock,
} from "react-icons/fi";

import { PageHeader } from "../../components";
import { Button, Card, Alert, LoadingSpinner } from "../../ui";
import { useAuth } from "../../context/AuthContext";
import useSettings from "../../hooks/useSettings";
import { PERMISSIONS } from "../../constants/permissions";

import {
  GeneralSettings,
  SubjectSettings,
  LessonSettings,
  MediaSettings,
  AdministratorSettings,
  AuditLogSettings,
  TrashSettings,
} from "./components";

import styles from "./Settings.module.css";

const MENU = [
  { key: "general", label: "General", icon: FiSettings, permission: PERMISSIONS.SETTINGS.VIEW },
  { key: "subjects", label: "Subjects", icon: FiBook, permission: PERMISSIONS.SETTINGS.VIEW },
  { key: "lessons", label: "Lessons", icon: FiFileText, permission: PERMISSIONS.SETTINGS.VIEW },
  { key: "media", label: "Media", icon: FiImage, permission: PERMISSIONS.SETTINGS.VIEW },
  { key: "administrators", label: "Administrators", icon: FiUsers, permission: PERMISSIONS.SETTINGS.VIEW },
  { key: "auditLogs", label: "Audit Logs", icon: FiClipboard, permission: PERMISSIONS.SETTINGS.VIEW },
  { key: "trash", label: "Trash", icon: FiTrash2, permission: PERMISSIONS.SETTINGS.VIEW },
];

const Settings = () => {
  const { admin, hasPermission } = useAuth();
  const { settings, loading, updateSection } = useSettings();

  const canView = hasPermission(PERMISSIONS.SETTINGS.VIEW);
  const canEdit = hasPermission(PERMISSIONS.SETTINGS.EDIT);

  const availableMenu = MENU.filter((item) => hasPermission(item.permission));

  const [activeTab, setActiveTab] = useState("general");
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);

  const [alert, setAlert] = useState({
    show: false,
    type: "",
    message: "",
  });

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  useEffect(() => {
    if (!alert.show) return;
    const timer = setTimeout(() => {
      setAlert({ show: false, type: "", message: "" });
    }, 5000);
    return () => clearTimeout(timer);
  }, [alert.show]);

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
  };

  const handleSectionChange = (sectionKey, updatedSectionData) => {
    setFormData((prev) => ({
      ...prev,
      [sectionKey]: updatedSectionData,
    }));
  };

  const handleSaveActiveSection = async () => {
    if (!canEdit) {
      return showAlert("error", "You lack permission to modify system settings.");
    }
    setSaving(true);
    const activeSectionData = formData[activeTab] || {};

    const result = await updateSection(activeTab, activeSectionData, admin);
    setSaving(false);

    showAlert(
      result.success ? "success" : "error",
      result.success
        ? `${MENU.find((item) => item.key === activeTab)?.label} settings saved successfully.`
        : result.message
    );
  };

  const renderActiveSection = () => {
    if (!formData || Object.keys(formData).length === 0) return null;

    switch (activeTab) {
      case "general":
        return (
          <GeneralSettings
            data={formData.general || {}}
            onChange={(data) => handleSectionChange("general", data)}
          />
        );
      case "subjects":
        return (
          <SubjectSettings
            data={formData.subjects || {}}
            onChange={(data) => handleSectionChange("subjects", data)}
          />
        );
      case "lessons":
        return (
          <LessonSettings
            data={formData.lessons || {}}
            onChange={(data) => handleSectionChange("lessons", data)}
          />
        );
      case "media":
        return (
          <MediaSettings
            data={formData.media || {}}
            onChange={(data) => handleSectionChange("media", data)}
          />
        );
      case "administrators":
        return (
          <AdministratorSettings
            data={formData.administrators || {}}
            onChange={(data) => handleSectionChange("administrators", data)}
          />
        );
      case "auditLogs":
        return (
          <AuditLogSettings
            data={formData.auditLogs || {}}
            onChange={(data) => handleSectionChange("auditLogs", data)}
          />
        );
      case "trash":
        return (
          <TrashSettings
            data={formData.trash || {}}
            onChange={(data) => handleSectionChange("trash", data)}
          />
        );
      default:
        return null;
    }
  };

  if (!canView) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <FiLock size={48} />
        <h2>Access Denied</h2>
        <p>You do not have permission to view System Settings.</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <PageHeader title="System Settings" />

      {alert.show && (
        <Alert
          type={alert.type}
          onClose={() => setAlert({ show: false, type: "", message: "" })}
        >
          {alert.message}
        </Alert>
      )}

      <div className={styles.layout}>
        <Card className={styles.sidebar}>
          {availableMenu.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                className={`${styles.menuItem} ${isActive ? styles.active : ""}`}
                onClick={() => setActiveTab(item.key)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </Card>

        <Card className={styles.content}>
          {loading ? (
            <div className={styles.loadingWrapper}>
              <LoadingSpinner />
            </div>
          ) : (
            <>
              {renderActiveSection()}

              {canEdit && (
                <div className={styles.footer}>
                  <Button onClick={handleSaveActiveSection} disabled={saving}>
                    {saving ? "Saving Changes..." : "Save Section Settings"}
                  </Button>
                </div>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Settings;

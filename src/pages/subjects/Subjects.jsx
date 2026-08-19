import { useState, useEffect, useMemo } from "react";
import { FiPlus, FiEdit, FiTrash2, FiPower, FiLock } from "react-icons/fi";
import {
  PageHeader,
  DataTable,
  ActionMenu,
  StatusBadge,
  ConfirmDialog,
} from "../../components";
import { Button, Modal, Input, Textarea, Alert } from "../../ui";
import useSubjects from "../../hooks/useSubjects";
import { useAuth } from "../../context/AuthContext";
import { PERMISSIONS } from "../../constants/permissions";
import Can from "../../components/Can";
import styles from "./Subjects.module.css";

const Subjects = () => {
  const { hasPermission } = useAuth();
  const {
    subjects,
    loading,
    createSubject,
    updateSubject,
    toggleStatus,
    deleteSubject,
    subjectSettings,
  } = useSubjects();

  const canView = hasPermission(PERMISSIONS.SUBJECTS.VIEW);
  const canCreate = hasPermission(PERMISSIONS.SUBJECTS.CREATE);
  const canEdit = hasPermission(PERMISSIONS.SUBJECTS.EDIT);
  const canDelete = hasPermission(PERMISSIONS.SUBJECTS.DELETE);

  const emptyForm = { name: "", description: "" };
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: "", message: "" });

  useEffect(() => {
    if (!alert.show) return;
    const timer = setTimeout(() => {
      setAlert({ show: false, type: "", message: "" });
    }, 5000);
    return () => clearTimeout(timer);
  }, [alert.show]);

  const showAlert = (type, message) => setAlert({ show: true, type, message });

  const resetForm = () => {
    setForm(emptyForm);
    setEditing(null);
    setModalOpen(false);
    setAlert({ show: false, type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing && !canEdit) {
      return showAlert("error", "You lack permission to edit subjects.");
    }
    if (!editing && !canCreate) {
      return showAlert("error", "You lack permission to create subjects.");
    }
    if (!form.name.trim()) return showAlert("error", "Subject name is required.");

    if (subjectSettings?.requireDescription && !form.description.trim()) {
      return showAlert("error", "Subject description is required per system settings.");
    }

    setSaving(true);
    try {
      const result = editing
        ? await updateSubject(editing.id, form)
        : await createSubject(form);

      if (!result.success) throw new Error(result.message);

      showAlert("success", result.message);
      setTimeout(() => resetForm(), 1200);
    } catch (error) {
      showAlert("error", error.message || "An unexpected error occurred.");
    } finally {
      setSaving(false);
    }
  };

  const columns = useMemo(() => [
    { key: "name", title: "Subject" },
    { key: "description", title: "Description" },
    { key: "lessonCount", title: "Lessons" },
    {
      key: "status",
      title: "Status",
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: "actions",
      title: "Actions",
      render: (r) => {
        const items = [];
        if (canEdit) {
          items.push(
            {
              label: "Edit",
              icon: FiEdit,
              onClick: () => {
                setEditing(r);
                setForm({ name: r.name, description: r.description || "" });
                setModalOpen(true);
              },
            },
            {
              label: r.status === "active" ? "Deactivate" : "Activate",
              icon: FiPower,
              onClick: async () => {
                const res = await toggleStatus(r);
                showAlert(res.success ? "success" : "error", res.message);
              },
            }
          );
        }
        if (canDelete && r.lessonCount === 0) {
          items.push({
            label: "Delete",
            icon: FiTrash2,
            onClick: () => setDeleteItem(r),
          });
        }

        return items.length > 0 ? <ActionMenu items={items} /> : <span>-</span>;
      },
    },
  ], [canEdit, canDelete, toggleStatus]);

  if (!canView) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <FiLock size={48} />
        <h2>Access Denied</h2>
        <p>You do not have permission to view Subjects.</p>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        title="Subjects"
        action={
          <Can perform={PERMISSIONS.SUBJECTS.CREATE}>
            <Button onClick={() => setModalOpen(true)}>
              <FiPlus /> Add Subject
            </Button>
          </Can>
        }
      />

      {!modalOpen && alert.show && (
        <Alert type={alert.type} onClose={() => setAlert({ show: false })}>
          {alert.message}
        </Alert>
      )}

      <DataTable loading={loading} data={subjects} columns={columns} />

      <Modal open={modalOpen} onClose={resetForm}>
        {alert.show && (
          <div className={styles.modalAlert}>
            <Alert type={alert.type} onClose={() => setAlert({ show: false })}>
              {alert.message}
            </Alert>
          </div>
        )}

        <div className={styles.modalHeader}>
          <h2>{editing ? "Edit Subject" : "Add Subject"}</h2>
          <button className={styles.closeBtn} onClick={resetForm}>
            ✖️
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            label="Subject Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Mathematics"
          />

          <Textarea
            label={`Description ${
              subjectSettings?.requireDescription ? "(Required)" : "(Optional)"
            }`}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Provide brief outline for this subject..."
          />

          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : editing ? "Update" : "Create"}
          </Button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteItem}
        title="Delete Subject"
        message={`Are you sure you want to permanently delete "${deleteItem?.name}"? This action cannot be undone.`}
        onConfirm={async () => {
          if (!canDelete) return;
          const res = await deleteSubject(deleteItem);
          showAlert(res.success ? "success" : "error", res.message);
          setDeleteItem(null);
        }}
        onCancel={() => setDeleteItem(null)}
      />
    </div>
  );
};

export default Subjects;

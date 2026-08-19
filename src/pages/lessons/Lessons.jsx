import { useState, useEffect, useMemo } from "react";
import { FiPlus, FiEdit, FiTrash2, FiCheckCircle, FiCircle, FiUploadCloud, FiLock } from "react-icons/fi";
import { PageHeader, DataTable, ActionMenu, StatusBadge, ConfirmDialog, UploadProgress } from "../../components";
import { Button, Modal, Input, Textarea, Select, Alert } from "../../ui";
import useLessons from "../../hooks/useLessons";
import useSubjects from "../../hooks/useSubjects";
import useSettings from "../../hooks/useSettings";
import cloudinaryService from "../../services/cloudinaryService";
import { useAuth } from "../../context/AuthContext";
import { PERMISSIONS } from "../../constants/permissions";
import Can from "../../components/Can";
import styles from "./Lessons.module.css";

const Lessons = () => {
  const { hasPermission } = useAuth();
  const { lessons, loading, createLesson, updateLesson, togglePublish, moveToTrash } = useLessons();
  const { subjects } = useSubjects();
  const { settings } = useSettings();

  const canView = hasPermission(PERMISSIONS.LESSONS.VIEW);
  const canCreate = hasPermission(PERMISSIONS.LESSONS.CREATE);
  const canEdit = hasPermission(PERMISSIONS.LESSONS.EDIT);
  const canDelete = hasPermission(PERMISSIONS.LESSONS.DELETE);
  const canPublish = hasPermission(PERMISSIONS.LESSONS.PUBLISH);

  const emptyForm = { title: "", description: "", number: "", subjectId: "", subjectName: "", audioFile: null };
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [alert, setAlert] = useState({ show: false, type: "", message: "" });

  useEffect(() => {
    if (!alert.show) return;
    const timer = setTimeout(() => setAlert({ show: false, type: "", message: "" }), 5000);
    return () => clearTimeout(timer);
  }, [alert.show]);

  const showAlert = (type, message) => setAlert({ show: true, type, message });

  const resetForm = () => {
    setForm(emptyForm);
    setEditing(null);
    setModalOpen(false);
    setUploading(false);
    setUploadProgress(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing && !canEdit) {
      return showAlert("error", "You lack permission to edit lessons.");
    }
    if (!editing && !canCreate) {
      return showAlert("error", "You lack permission to create lessons.");
    }
    if (!form.title.trim()) return showAlert("error", "Lesson title is required.");
    if (!form.subjectId) return showAlert("error", "Please select a subject.");
    if (!editing && !form.audioFile) return showAlert("error", "Please choose an audio file.");

    setSaving(true);  
    try {  
      let audioData = editing?.audio || null;  

      if (form.audioFile) {  
        setUploading(true);  
        const upload = cloudinaryService.uploadAudio(
          form.audioFile, 
          {  
            onProgress: setUploadProgress,  
            onSuccess: (res) => setUploadProgress(res.upload),  
            onError: (err) => { setUploadProgress(err.upload); showAlert("error", err.message); },  
            onCancel: (upload) => {  
              setUploadProgress(upload);  
              setUploading(false);  
            },  
          },
          { 
            maxSizeMB: settings?.lessons?.maxAudioSizeMB || 100,
            skipMediaSync: true
          }
        );  
        const result = await upload.promise;  
          
        if (!result.success) {  
          if (result.message === "Upload cancelled.") return;  
          throw new Error(result.message);  
        }  
        audioData = result.data;  
      }  

      const payload = { 
        title: form.title, 
        description: form.description, 
        number: form.number,
        subjectId: form.subjectId, 
        subjectName: form.subjectName, 
        audio: audioData,
        status: editing ? editing.status : (settings?.lessons?.defaultStatus || "published")
      };  
      
      const response = editing ? await updateLesson(editing.id, payload) : await createLesson(payload);  
      if (!response.success) throw new Error(response.message);  

      showAlert("success", editing ? "Lesson updated successfully." : "Lesson created successfully.");  
      setTimeout(() => resetForm(), 1500);  

    } catch (error) {  
      if (error.message !== "Upload cancelled.") {  
        showAlert("error", error.message || "An unexpected error occurred.");  
      }  
    } finally {  
      setSaving(false);  
      setUploading(false);  
    }
  };

  const columns = useMemo(() => [
    { key: "number", title: "No." },
    { key: "title", title: "Title" },
    { key: "subjectName", title: "Subject" },
    { key: "status", title: "Status", render: (row) => <StatusBadge status={row.status} /> },
    {
      key: "actions",
      title: "Actions",
      render: (row) => {
        const actions = [];
        if (canEdit) {
          actions.push({
            label: "Edit",
            icon: FiEdit,
            onClick: () => {
              setEditing(row);
              setForm({
                title: row.title,
                description: row.description,
                number: row.number || "",
                subjectId: row.subjectId,
                subjectName: row.subjectName,
                audioFile: null,
              });
              setModalOpen(true);
            },
          });
        }
        if (canPublish) {
          actions.push({
            label: row.status === "published" ? "Unpublish" : "Publish",
            icon: row.status === "published" ? FiCircle : FiCheckCircle,
            onClick: async () => {
              const res = await togglePublish(row);
              showAlert(res.success ? "success" : "error", res.message);
            },
          });
        }
        if (canDelete) {
          actions.push({
            label: "Trash",
            icon: FiTrash2,
            onClick: () => setDeleteItem(row),
          });
        }

        return actions.length > 0 ? <ActionMenu items={actions} /> : <span>-</span>;
      },
    },
  ], [canEdit, canPublish, canDelete, togglePublish]);

  if (!canView) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <FiLock size={48} />
        <h2>Access Denied</h2>
        <p>You do not have permission to view Lessons.</p>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        title="Lessons"
        action={
          <Can perform={PERMISSIONS.LESSONS.CREATE}>
            <Button onClick={() => setModalOpen(true)}>
              <FiPlus /> Add Lesson
            </Button>
          </Can>
        }
      />

      {!modalOpen && alert.show && (  
        <Alert type={alert.type} onClose={() => setAlert({ show: false })}>{alert.message}</Alert>  
      )}  

      <DataTable loading={loading} data={lessons} columns={columns} />  

      <Modal open={modalOpen} onClose={resetForm}>  
        {alert.show && (  
          <div className={styles.modalAlert}>  
            <Alert type={alert.type} onClose={() => setAlert({ show: false })}>{alert.message}</Alert>  
          </div>  
        )}  

        <div className={styles.modalHeader}>
          <h2>{editing ? "Edit Lesson" : "Add Lesson"}</h2>  
          <button className={styles.closeBtn} onClick={resetForm}>✖️</button>
        </div>
          
        <form onSubmit={handleSubmit} className={styles.form}>  
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />  
          <Input type="number" label="Lesson Number (e.g. 1, 2, 3)" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
          <Select label="Subject" value={form.subjectId} onChange={(e) => {  
            const sub = subjects.find(s => s.id === e.target.value);  
            setForm({...form, subjectId: e.target.value, subjectName: sub?.name || ""});  
          }}>  
            <option value="">Select Subject</option>  
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}  
          </Select>  
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} />  

          <label className={styles.uploadBox}>
            <FiUploadCloud />
            <span>{form.audioFile?.name || (editing?.audio ? "Replace Existing Audio" : "Select Audio File (.mp3, .wav)")}</span>
            <input 
              type="file" 
              accept="audio/*" 
              hidden 
              disabled={saving || uploading} 
              onChange={(e) => setForm({ ...form, audioFile: e.target.files[0] })} 
            />
          </label>

          {uploadProgress?.visible && (  
            <UploadProgress {...uploadProgress} onCancel={uploading ? () => cloudinaryService.cancelUpload() : undefined} />  
          )}  

          <Button type="submit" disabled={saving || uploading}>{saving ? "Saving..." : "Submit"}</Button>  
        </form>  
      </Modal>  

      <ConfirmDialog   
        open={!!deleteItem}   
        title="Move Lesson to Trash"   
        message="Are you sure you want to move this lesson to trash?"  
        onConfirm={async () => {  
          if (!canDelete) return;
          const res = await moveToTrash(deleteItem);  
          showAlert(res.success ? "success" : "error", res.message);  
          setDeleteItem(null);  
        }}   
        onCancel={() => setDeleteItem(null)}   
      />  
    </div>
  );
};

export default Lessons;

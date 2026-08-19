import { useState, useEffect, useMemo } from "react";
import { FiPlus, FiTrash2, FiCopy, FiUploadCloud, FiEye, FiLock } from "react-icons/fi";
import { PageHeader, DataTable, ActionMenu, ConfirmDialog, UploadProgress } from "../../components";
import { Button, Modal, Alert, Select } from "../../ui";
import useMedia from "../../hooks/useMedia";
import useSettings from "../../hooks/useSettings";
import cloudinaryService from "../../services/cloudinaryService";
import { useAuth } from "../../context/AuthContext";
import { PERMISSIONS } from "../../constants/permissions";
import Can from "../../components/Can";
import styles from "./Media.module.css";

const Media = () => {
  const { user, hasPermission } = useAuth();
  const { media, loading, moveToTrash, refresh } = useMedia();
  const { settings } = useSettings();

  const canView = hasPermission(PERMISSIONS.MEDIA.VIEW);
  const canUpload = hasPermission(PERMISSIONS.MEDIA.UPLOAD);
  const canDelete = hasPermission(PERMISSIONS.MEDIA.DELETE);

  const [openModal, setOpenModal] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [uploadTask, setUploadTask] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: "", message: "" });
  const [form, setForm] = useState({ type: "audio", file: null });

  useEffect(() => {
    if (!alert.show) return;
    const timer = setTimeout(() => setAlert({ show: false, type: "", message: "" }), 5000);
    return () => clearTimeout(timer);
  }, [alert.show]);

  const showAlert = (type, message) => setAlert({ show: true, type, message });

  const resetForm = () => {
    setForm({ type: "audio", file: null });
    setUploadTask(null);
    setUploadProgress(null);
    setIsUploading(false);
    setOpenModal(false);
  };

  const getAcceptAttribute = (type) => {
    switch (type) {
      case "audio": return "audio/*";
      case "video": return "video/*";
      case "pdf": return ".pdf,application/pdf";
      case "image": return "image/*";
      default: return undefined;
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!canUpload) return showAlert("error", "You lack permission to upload files.");
    if (!form.file) return showAlert("error", "Please select a file.");

    setIsUploading(true);
    const callbacks = {
      onProgress: setUploadProgress,
      onSuccess: async ({ upload }) => {
        setUploadProgress(upload);
        showAlert("success", "File uploaded and added to Media Library.");
        refresh();
        setIsUploading(false);
        setTimeout(resetForm, 1200);
      },
      onError: (err) => {
        setUploadProgress(err.upload);
        showAlert("error", err.message);
        setIsUploading(false);
      },
      onCancel: (cancelObj) => {
        setUploadProgress(cancelObj);
        setIsUploading(false);
      }
    };

    let upload;
    if (form.type === "audio") {
      upload = cloudinaryService.uploadAudio(form.file, callbacks, { 
        source: "media_page", 
        maxSizeMB: settings?.media?.maxAudioSizeMB || 100 
      });
    } else if (form.type === "video") {
      upload = cloudinaryService.uploadFile(
        form.file, 
        { folder: "media/videos", ...callbacks }, 
        { source: "media_page", maxSizeMB: settings?.media?.maxVideoSizeMB || 500 }
      );
    } else if (form.type === "pdf") {
      upload = cloudinaryService.uploadPdf(form.file, callbacks, { 
        source: "media_page", 
        maxSizeMB: settings?.media?.maxPdfSizeMB || 50 
      });
    } else {
      upload = cloudinaryService.uploadImage(form.file, callbacks, { 
        source: "media_page", 
        maxSizeMB: settings?.media?.maxImageSizeMB || 10 
      });
    }
    
    setUploadTask(upload);
    
    try {
      await upload.promise;
    } finally {
      setUploadTask(null);
    }
  };

  const columns = useMemo(() => [
    { key: "name", title: "File Name" },
    { key: "format", title: "Format", render: (r) => (r.format || "N/A").toUpperCase() },
    { key: "bytes", title: "Size", render: (r) => r.bytes ? `${(r.bytes / 1024 / 1024).toFixed(2)} MB` : "--" },
    { key: "source", title: "Source", render: (r) => r.source || "media_page" },
    {
      key: "actions",
      title: "Actions",
      render: (r) => {
        const items = [
          { 
            label: "View / Open", 
            icon: FiEye, 
            onClick: () => {
              if (!r?.url) return;
              const fileUrl = r.url.replace("/fl_attachment/", "/");
              window.open(fileUrl, "_blank", "noopener,noreferrer");
            }
          },
          { 
            label: "Copy Link", 
            icon: FiCopy, 
            onClick: () => {
              navigator.clipboard.writeText(r.url);
              showAlert("success", "URL copied to clipboard!");
            } 
          },
        ];

        if (canDelete) {
          items.push({ 
            label: "Trash", 
            icon: FiTrash2, 
            onClick: () => setDeleteItem(r) 
          });
        }

        return <ActionMenu items={items} />;
      }
    }
  ], [canDelete]);

  if (!canView) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <FiLock size={48} />
        <h2>Access Denied</h2>
        <p>You do not have permission to view Media Library.</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title="Media Library"
        action={
          <Can perform={PERMISSIONS.MEDIA.UPLOAD}>
            <Button onClick={() => setOpenModal(true)}><FiPlus /> Upload File</Button>
          </Can>
        }
      />

      {!openModal && alert.show && (
        <Alert type={alert.type} onClose={() => setAlert({ show: false })}>{alert.message}</Alert>
      )}

      <DataTable loading={loading} data={media} columns={columns} />

      <Modal open={openModal} onClose={resetForm}>
        {alert.show && (
          <div className={styles.modalAlert}>
            <Alert type={alert.type} onClose={() => setAlert({ show: false })}>{alert.message}</Alert>
          </div>
        )}

        <div className={styles.modalHeader}>
          <h2>Upload Media</h2>
          <button className={styles.closeBtn} onClick={resetForm}>✖️</button>
        </div>

        <form className={styles.form} onSubmit={handleUpload}>
          <Select label="Media Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, file: null })}>
            <option value="audio">Audio (.mp3, .wav)</option>
            <option value="video">Video (.mp4, .mkv)</option>
            <option value="pdf">PDF Document (.pdf)</option>
            <option value="image">Image (.jpg, .png)</option>
          </Select>

          <label className={styles.uploadBox}>
            <FiUploadCloud />
            <span>{form.file?.name || "Select File to Upload"}</span>
            <input 
              type="file" 
              accept={getAcceptAttribute(form.type)}
              hidden 
              disabled={isUploading} 
              onChange={(e) => setForm({ ...form, file: e.target.files[0] })} 
            />
          </label>

          {uploadProgress?.visible && (
            <UploadProgress 
              {...uploadProgress} 
              onCancel={isUploading ? () => uploadTask?.cancel() : undefined} 
            />
          )}

          <Button type="submit" disabled={isUploading}>{isUploading ? "Uploading..." : "Start Upload"}</Button>
        </form>
      </Modal>

      <ConfirmDialog 
        open={!!deleteItem} 
        title="Move to Trash"
        message="Are you sure you want to move this file to trash? This will also trash any associated lesson."
        onConfirm={async () => { 
          if (!canDelete) return;
          await moveToTrash(deleteItem, user); 
          refresh(); 
          setDeleteItem(null); 
          showAlert("success", "Moved to trash.");
        }} 
        onCancel={() => setDeleteItem(null)} 
      />
    </div>
  );
};

export default Media;

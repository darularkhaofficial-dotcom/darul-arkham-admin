import styles from "./ConfirmDialog.module.css";

const ConfirmDialog = ({
  open,
  title = "Confirm Action",
  message = "",
  confirmText = "Confirm",
  cancelText = "Cancel",
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) {
    return null;
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.dialog}>
        <h3>{title}</h3>

        <p>{message}</p>

        <div className={styles.actions}>
          <button
            className={
              styles.cancelButton
            }
            onClick={onCancel}
            disabled={loading}
          >
            {cancelText}
          </button>

          <button
            className={`${styles.confirmButton}
            ${
              danger
                ? styles.danger
                : ""
            }`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
import styles from "./Modal.module.css";

const Modal = ({
  open,
  title,
  children,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className={styles.overlay}
      onClick={onClose}
    >
      <div
        className={styles.modal}
        onClick={(e) =>
          e.stopPropagation()
        }
      >
        {title && (
          <div className={styles.header}>
            <h3>{title}</h3>
          </div>
        )}

        <div className={styles.body}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
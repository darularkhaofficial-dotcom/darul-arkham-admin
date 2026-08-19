import styles from "./Textarea.module.css";

const Textarea = ({
  label,
  error,
  className = "",
  ...props
}) => {
  return (
    <div className={styles.group}>
      {label && (
        <label className={styles.label}>
          {label}
        </label>
      )}

      <textarea
        className={`
          ${styles.textarea}
          ${error ? styles.error : ""}
          ${className}
        `}
        {...props}
      />

      {error && (
        <p className={styles.errorText}>
          {error}
        </p>
      )}
    </div>
  );
};

export default Textarea;
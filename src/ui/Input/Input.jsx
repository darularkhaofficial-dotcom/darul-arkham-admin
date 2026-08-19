import styles from "./Input.module.css";

const Input = ({
  label,
  error,
  helperText,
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

      <input
        className={`
          ${styles.input}
          ${error ? styles.errorInput : ""}
          ${className}
        `}
        {...props}
      />

      {error && (
        <small className={styles.error}>
          {error}
        </small>
      )}

      {!error && helperText && (
        <small className={styles.helper}>
          {helperText}
        </small>
      )}
    </div>
  );
};

export default Input;
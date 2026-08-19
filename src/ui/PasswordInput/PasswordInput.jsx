import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

import styles from "./PasswordInput.module.css";

const PasswordInput = ({
  label,
  error,
  helperText,
  className = "",
  ...props
}) => {
  const [showPassword, setShowPassword] =
    useState(false);

  return (
    <div className={styles.group}>
      {label && (
        <label className={styles.label}>
          {label}
        </label>
      )}

      <div className={styles.wrapper}>
        <input
          type={
            showPassword
              ? "text"
              : "password"
          }
          className={`
            ${styles.input}
            ${
              error
                ? styles.errorInput
                : ""
            }
            ${className}
          `}
          {...props}
        />

        <button
          type="button"
          className={styles.toggle}
          onClick={() =>
            setShowPassword(
              !showPassword
            )
          }
        >
          {showPassword ? (
            <FiEyeOff size={18} />
          ) : (
            <FiEye size={18} />
          )}
        </button>
      </div>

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

export default PasswordInput;
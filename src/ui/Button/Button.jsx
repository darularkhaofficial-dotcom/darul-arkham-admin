import styles from "./Button.module.css";

const Button = ({
  children,
  type = "button",
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled = false,
  icon,
  onClick,
}) => {
  const className = `
    ${styles.button}
    ${styles[variant]}
    ${styles[size]}
    ${fullWidth ? styles.fullWidth : ""}
  `;

  return (
    <button
      type={type}
      className={className}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? (
        <span className={styles.loader} />
      ) : (
        <>
          {icon && (
            <span className={styles.icon}>
              {icon}
            </span>
          )}

          {children}
        </>
      )}
    </button>
  );
};

export default Button;
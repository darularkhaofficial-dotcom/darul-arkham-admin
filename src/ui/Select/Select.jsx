import styles from "./Select.module.css";

const Select = ({
  label,
  options = [],
  children,
  error,
  ...props
}) => {
  return (
    <div className={styles.group}>
      {label && (
        <label className={styles.label}>
          {label}
        </label>
      )}

      <select
        className={styles.select}
        {...props}
      >
        {children ? (
          children
        ) : (
          <>
            <option value="">Select option</option>

            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </>
        )}
      </select>

      {error && (
        <span className={styles.error}>
          {error}
        </span>
      )}
    </div>
  );
};

export default Select;
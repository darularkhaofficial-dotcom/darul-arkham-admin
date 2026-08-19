import styles from "./Checkbox.module.css";

const Checkbox = ({
  label,
  ...props
}) => {
  return (
    <label className={styles.label}>
      <input
        type="checkbox"
        {...props}
      />

      <span>{label}</span>
    </label>
  );
};

export default Checkbox;
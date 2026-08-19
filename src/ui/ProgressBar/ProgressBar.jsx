import styles from "./ProgressBar.module.css";

const ProgressBar = ({
  value = 0,
  max = 100,
  size = "md",
  variant = "primary",
  showLabel = false,
  animated = true,
  striped = false,
}) => {
  const percentage = Math.min(
    Math.max((value / max) * 100, 0),
    100
  );

  return (
    <div className={styles.wrapper}>
      <div
        className={`${styles.track} ${styles[size]}`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
      >
        <div
          className={`
            ${styles.fill}
            ${styles[variant]}
            ${animated ? styles.animated : ""}
            ${striped ? styles.striped : ""}
          `}
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>

      {showLabel && (
        <span className={styles.label}>
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
};

export default ProgressBar;
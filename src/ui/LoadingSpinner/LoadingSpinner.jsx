import styles from "./LoadingSpinner.module.css";

const LoadingSpinner = ({
  fullScreen = false,
}) => {
  return (
    <div
      className={
        fullScreen
          ? styles.fullScreen
          : styles.container
      }
    >
      <div className={styles.spinner} />
    </div>
  );
};

export default LoadingSpinner;
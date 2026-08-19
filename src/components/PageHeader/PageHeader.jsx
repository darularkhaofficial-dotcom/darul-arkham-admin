import styles from "./PageHeader.module.css";

const PageHeader = ({
  title,
  description,
  action,
}) => {
  return (
    <div className={styles.header}>
      <div className={styles.content}>
        <h1>{title}</h1>

        {description && (
          <p>{description}</p>
        )}
      </div>

      {action && (
        <div className={styles.action}>
          {action}
        </div>
      )}
    </div>
  );
};

export default PageHeader;
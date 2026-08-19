import styles from "./StatusBadge.module.css";

const StatusBadge = ({
  status = "active",
}) => {
  const normalized =
    status.toLowerCase();

  return (
    <span
      className={`${styles.badge}
      ${
        styles[normalized] || ""
      }`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
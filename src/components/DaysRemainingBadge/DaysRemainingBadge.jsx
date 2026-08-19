import React from "react";
import styles from "./DaysRemainingBadge.module.css";

const DaysRemainingBadge = ({ deleteAfter, maxDays = 1 }) => {
  if (!deleteAfter) {
    return <span className={`${styles.badge} ${styles.gray}`}>--</span>;
  }

  const deletedTime =
    typeof deleteAfter.toMillis === "function"
      ? deleteAfter.toMillis()
      : typeof deleteAfter.toDate === "function"
      ? deleteAfter.toDate().getTime()
      : new Date(deleteAfter).getTime();

  if (isNaN(deletedTime)) {
    return <span className={`${styles.badge} ${styles.gray}`}>--</span>;
  }

  const expirationTime = deletedTime + Number(maxDays) * 24 * 60 * 60 * 1000;
  const now = Date.now();
  const diffMs = expirationTime - now;
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (daysLeft < 0) {
    return <span className={`${styles.badge} ${styles.red}`}>Expired</span>;
  }

  if (daysLeft === 0) {
    return <span className={`${styles.badge} ${styles.red}`}>Purging Soon</span>;
  }

  if (daysLeft <= 1) {
    return <span className={`${styles.badge} ${styles.yellow}`}>1 day left</span>;
  }

  return (
    <span className={`${styles.badge} ${styles.green}`}>
      {daysLeft} days left
    </span>
  );
};

export default DaysRemainingBadge;

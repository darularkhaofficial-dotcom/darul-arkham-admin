// components/UploadProgress/UploadProgress.jsx
import React from "react";
import { FiXCircle, FiClock, FiZap } from "react-icons/fi";
import styles from "./UploadProgress.module.css";

const UploadProgress = ({ 
  percentage = 0, 
  formattedLoaded, 
  formattedTotal, 
  speed, 
  remainingTime, 
  fileName, 
  onCancel 
}) => {
  return (
    <div className={styles.progressContainer}>
      <div className={styles.header}>
        <span className={styles.fileName}>{fileName || "Uploading file..."}</span>
        {onCancel && (
          <button type="button" className={styles.cancelBtn} onClick={onCancel}>
            <FiXCircle /> Cancel
          </button>
        )}
      </div>

      <div className={styles.track}>
        <div className={styles.bar} style={{ width: `${percentage}%` }} />
      </div>

      <div className={styles.details}>
        <div className={styles.stats}>
          <span>{percentage}%</span>
          {formattedLoaded && formattedTotal && (
            <span>• {formattedLoaded} / {formattedTotal}</span>
          )}
        </div>

        <div className={styles.speedInfo}>
          {speed && <span><FiZap /> {speed}</span>}
          {remainingTime && <span><FiClock /> {remainingTime} rem.</span>}
        </div>
      </div>
    </div>
  );
};

export default UploadProgress;

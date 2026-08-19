import React from "react";
import { Input, Checkbox } from "../../../ui";
import styles from "../Settings.module.css";

const AuditLogSettings = ({ data = {}, onChange }) => {
  const update = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className={styles.section}>
      <div>
        <h2 className={styles.sectionTitle}>Audit Log Settings</h2>
        <p className={styles.sectionDescription}>
          Set up security audit tracking options, automatic cleanup, and data retention windows.
        </p>
      </div>

      <div className={styles.group}>
        <div className={styles.row}>
          <Input
            label="Historical Log Retention (Days)"
            type="number"
            value={data.retainDays ?? 90}
            onChange={(e) => update("retainDays", Number(e.target.value))}
          />
        </div>

        <Checkbox
          label="Enable Audit Trail Logging"
          checked={Boolean(data.enabled ?? true)}
          onChange={(e) => update("enabled", e.target.checked)}
        />

        <Checkbox
          label="Enable Automated Daily Log Cleanup"
          checked={Boolean(data.autoCleanup ?? true)}
          onChange={(e) => update("autoCleanup", e.target.checked)}
        />
      </div>
    </div>
  );
};

export default AuditLogSettings;

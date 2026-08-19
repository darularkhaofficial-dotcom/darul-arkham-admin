import React from "react";
import { Input, Checkbox } from "../../../ui";
import styles from "../Settings.module.css";

const TrashSettings = ({ data = {}, onChange }) => {
  const update = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className={styles.section}>
      <div>
        <h2 className={styles.sectionTitle}>Trash & Retention Settings</h2>
        <p className={styles.sectionDescription}>
          Configure soft-delete retention and automated purge limits.
        </p>
      </div>

      <div className={styles.group}>
        <div className={styles.row}>
          <Input
            label="Auto Purge Items Older Than (Days)"
            type="number"
            value={data.deleteAfterDays ?? 7}
            onChange={(e) => update("deleteAfterDays", Number(e.target.value))}
          />
        </div>

        <Checkbox
          label="Enable Trash Functionality"
          checked={Boolean(data.enabled ?? true)}
          onChange={(e) => update("enabled", e.target.checked)}
        />

        <Checkbox
          label="Enable Automated Periodic Trash Cleanup"
          checked={Boolean(data.autoDelete ?? true)}
          onChange={(e) => update("autoDelete", e.target.checked)}
        />
      </div>
    </div>
  );
};

export default TrashSettings;

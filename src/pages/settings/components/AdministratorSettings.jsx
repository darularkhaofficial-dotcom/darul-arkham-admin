import { Input, Checkbox } from "../../../ui";
import styles from "../Settings.module.css";

const AdministratorSettings = ({ data = {}, onChange }) => {
  const update = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className={styles.section}>
      <div>
        <h2 className={styles.sectionTitle}>Administrator Settings</h2>
        <p className={styles.sectionDescription}>
          Manage admin security policies, active session limits, and account access controls.
        </p>
      </div>

      <div className={styles.group}>
        <div className={styles.row}>
          <Input
            label="Session Timeout (Minutes)"
            type="number"
            value={data.sessionTimeoutMinutes ?? 60}
            onChange={(e) => update("sessionTimeoutMinutes", Number(e.target.value))}
          />

          <Input
            label="Max Failed Login Attempts"
            type="number"
            value={data.maxLoginAttempts ?? 5}
            onChange={(e) => update("maxLoginAttempts", Number(e.target.value))}
          />
        </div>

        <Checkbox
          label="Require Complex Passwords (8+ chars, numbers & special characters)"
          checked={Boolean(data.requireStrongPassword)}
          onChange={(e) => update("requireStrongPassword", e.target.checked)}
        />

        <Checkbox
          label="Force Password Reset Every 90 Days"
          checked={Boolean(data.forcePasswordReset)}
          onChange={(e) => update("forcePasswordReset", e.target.checked)}
        />
      </div>
    </div>
  );
};

export default AdministratorSettings;

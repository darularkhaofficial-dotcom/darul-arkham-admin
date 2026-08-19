import { Input, Select, Checkbox } from "../../../ui";
import styles from "../Settings.module.css";

const GeneralSettings = ({ data = {}, onChange }) => {
  const update = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className={styles.section}>
      <div>
        <h2 className={styles.sectionTitle}>General Settings</h2>
        <p className={styles.sectionDescription}>
          Configure basic parameters for your administrative workspace.
        </p>
      </div>

      <div className={styles.group}>
        <div className={styles.row}>
          <Input
            label="Site Name"
            value={data.siteName || ""}
            onChange={(e) => update("siteName", e.target.value)}
          />

          <Input
            label="Organization Name"
            value={data.organizationName || ""}
            onChange={(e) => update("organizationName", e.target.value)}
          />
        </div>

        <div className={styles.row}>
          <Select
            label="Default Timezone"
            value={data.timezone || "Africa/Lagos"}
            onChange={(e) => update("timezone", e.target.value)}
          >
            <option value="Africa/Lagos">Africa/Lagos (GMT+1)</option>
            <option value="UTC">UTC</option>
            <option value="Europe/London">Europe/London</option>
            <option value="Asia/Riyadh">Asia/Riyadh</option>
          </Select>
        </div>

        <Checkbox
          label="Enable System Maintenance Mode"
          checked={Boolean(data.maintenanceMode)}
          onChange={(e) => update("maintenanceMode", e.target.checked)}
        />
      </div>
    </div>
  );
};

export default GeneralSettings;

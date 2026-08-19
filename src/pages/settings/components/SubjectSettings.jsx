import { Input, Select, Checkbox } from "../../../ui";
import styles from "../Settings.module.css";

const SubjectSettings = ({ data = {}, onChange }) => {
  const update = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className={styles.section}>
      <div>
        <h2 className={styles.sectionTitle}>Subject Settings</h2>
        <p className={styles.sectionDescription}>
          Configure global defaults and name validation parameters for curriculum subjects.
        </p>
      </div>

      <div className={styles.group}>
        <div className={styles.row}>
          <Select
            label="Default Initial Status"
            value={data.defaultStatus || "active"}
            onChange={(e) => update("defaultStatus", e.target.value)}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </div>

        <Checkbox
          label="Allow Duplicate Subject Names"
          checked={Boolean(data.allowDuplicateNames)}
          onChange={(e) => update("allowDuplicateNames", e.target.checked)}
        />

        <Checkbox
          label="Require Description on Subject Creation"
          checked={Boolean(data.requireDescription)}
          onChange={(e) => update("requireDescription", e.target.checked)}
        />
      </div>
    </div>
  );
};

export default SubjectSettings;

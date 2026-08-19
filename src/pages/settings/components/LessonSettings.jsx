import { Input, Select, Checkbox } from "../../../ui";
import styles from "../Settings.module.css";

const LessonSettings = ({ data = {}, onChange }) => {
  const update = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className={styles.section}>
      <div>
        <h2 className={styles.sectionTitle}>Lesson Settings</h2>
        <p className={styles.sectionDescription}>
          Configure lesson publishing flows and attached media limits.
        </p>
      </div>

      <div className={styles.group}>
        <div className={styles.row}>
          <Select
            label="Default Publishing Status"
            value={data.defaultStatus || "published"}
            onChange={(e) => update("defaultStatus", e.target.value)}
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </Select>

          <Input
            label="Max Audio Attachment Size (MB)"
            type="number"
            value={data.maxAudioSizeMB ?? 100}
            onChange={(e) => update("maxAudioSizeMB", Number(e.target.value))}
          />
        </div>

        <Checkbox
          label="Allow Direct Audio File Replacement"
          checked={Boolean(data.allowAudioReplacement)}
          onChange={(e) => update("allowAudioReplacement", e.target.checked)}
        />
      </div>
    </div>
  );
};

export default LessonSettings;

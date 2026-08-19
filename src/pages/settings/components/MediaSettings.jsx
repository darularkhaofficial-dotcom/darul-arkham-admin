import { Input } from "../../../ui";
import styles from "../Settings.module.css";

const MediaSettings = ({ data = {}, onChange }) => {
  const update = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className={styles.section}>
      <div>
        <h2 className={styles.sectionTitle}>Media Settings</h2>
        <p className={styles.sectionDescription}>
          Specify upload size thresholds across platform assets.
        </p>
      </div>

      <div className={styles.group}>
        <div className={styles.row}>
          <Input
            label="Max Image Upload Size (MB)"
            type="number"
            value={data.maxImageSizeMB ?? 10}
            onChange={(e) => update("maxImageSizeMB", Number(e.target.value))}
          />

          <Input
            label="Max Audio Upload Size (MB)"
            type="number"
            value={data.maxAudioSizeMB ?? 100}
            onChange={(e) => update("maxAudioSizeMB", Number(e.target.value))}
          />
        </div>

        <div className={styles.row}>
          <Input
            label="Max PDF Document Size (MB)"
            type="number"
            value={data.maxPdfSizeMB ?? 50}
            onChange={(e) => update("maxPdfSizeMB", Number(e.target.value))}
          />

          <Input
            label="Max Video Upload Size (MB)"
            type="number"
            value={data.maxVideoSizeMB ?? 500}
            onChange={(e) => update("maxVideoSizeMB", Number(e.target.value))}
          />
        </div>
      </div>
    </div>
  );
};

export default MediaSettings;

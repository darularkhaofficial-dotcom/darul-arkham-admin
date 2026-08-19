import styles from "./DataTable.module.css";

const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  emptyText = "No records found.",
}) => {
  if (loading) {
    return (
      <div className={styles.empty}>
        Loading...
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={styles.empty}>
        {emptyText}
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>
                {column.title}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {data.map((row, index) => (
            <tr
              key={row.id || index}
            >
              {columns.map(
                (column) => (
                  <td
                    key={
                      column.key
                    }
                  >
                    {column.render
                      ? column.render(
                          row
                        )
                      : row[
                          column.key
                        ]}
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
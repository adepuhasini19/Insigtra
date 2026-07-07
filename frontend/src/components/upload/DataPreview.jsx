import './DataPreview.css'

export default function DataPreview({ uploadResult }) {
  const { preview, column_names, rows, columns, missing_summary } = uploadResult

  const totalMissing = Object.values(missing_summary).reduce((a, b) => a + b, 0)

  return (
    <div className="data-preview">
      <div className="preview-meta">
        <span className="badge badge-green">{rows.toLocaleString()} rows</span>
        <span className="badge badge-blue">{columns} columns</span>
        {totalMissing > 0 && (
          <span className="badge badge-orange">{totalMissing} missing values</span>
        )}
      </div>

      <div className="preview-table-wrap">
        <table className="preview-table">
          <thead>
            <tr>
              {column_names.map(col => (
                <th key={col}>
                  {col}
                  {missing_summary[col] > 0 && (
                    <span className="missing-flag" title={`${missing_summary[col]} missing`}>
                      ·{missing_summary[col]}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {preview.map((row, i) => (
              <tr key={i}>
                {column_names.map(col => (
                  <td key={col} title={String(row[col])}>
                    {String(row[col]) === 'nan' || String(row[col]) === 'None'
                      ? <span className="null-cell">—</span>
                      : String(row[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="preview-note">Showing first 5 of {rows.toLocaleString()} rows</p>
    </div>
  )
}

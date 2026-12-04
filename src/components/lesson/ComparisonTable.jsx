/**
 * ComparisonTable component
 * Renders accessible comparison tables for educational content
 */
export default function ComparisonTable({ title, headers, rows, caption, className = '' }) {
  return (
    <div className={`comparison-table-wrapper ${className}`}>
      {title && <h5 className="comparison-table-title">{title}</h5>}
      <div className="table-responsive">
        <table className="comparison-table">
          {caption && <caption>{caption}</caption>}
          <thead>
            <tr>
              {headers.map((header, idx) => (
                <th key={idx} scope="col">{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIdx) => (
              <tr key={rowIdx}>
                {row.map((cell, cellIdx) => (
                  <td key={cellIdx}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
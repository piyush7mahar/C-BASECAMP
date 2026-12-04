/**
 * DryRun component
 * Renders step-by-step execution tables for loops and other constructs
 */
export default function DryRun({ title, headers, rows, className = '' }) {
  if (!rows || rows.length === 0) return null;

  return (
    <div className={`dry-run ${className}`}>
      {title && <h5 className="dry-run-title">{title}</h5>}
      <div className="dry-run-table-wrapper">
        <table className="dry-run-table">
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

/**
 * Helper to create a loop dry run
 * Example usage:
 * createLoopDryRun(
 *   'for (int i = 1; i <= 3; i++)',
 *   ['Iteration', 'i', 'Condition i <= 3', 'Action', 'Next i'],
 *   [
 *     ['1', '1', 'true (1 <= 3)', 'print 1', '2'],
 *     ['2', '2', 'true (2 <= 3)', 'print 2', '3'],
 *     ['3', '3', 'true (3 <= 3)', 'print 3', '4'],
 *     ['4', '4', 'false (4 <= 3)', 'loop exits', '—']
 *   ]
 * )
 */
export function createLoopDryRun(title, headers, rows) {
  return <DryRun title={title} headers={headers} rows={rows} />;
}
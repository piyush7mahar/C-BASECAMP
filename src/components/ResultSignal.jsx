// Small original status sprites for search results. Pure decoration.
const signals = {
  keyword: ['M5 4h22v17H5z M5 8h22', 'M9 12l3 2-3 2m7 1h6', 'terminal'],
  function: ['M4 17h6l3-9 4 13 4-8h7', 'M13 8h.1 M17 21h.1', 'signal'],
  header: ['M5 6h16v13H5z M10 3h16v13M8 10h6m-6 4h10', 'M20 16h6v5h-6z', 'stack'],
  operator: ['M4 13h9m-4.5-4.5v9M18 10h8m-8 6h8', 'M6 5h20v16H6', 'signal'],
  concept: ['M7 12l9-7 9 7-9 7z M7 12h18', 'M7 12h.1M16 5h.1M25 12h.1M16 19h.1', 'node'],
  'data-structure': ['M8 12h16 M5 9h6v6H5z M13 9h6v6h-6z M21 9h6v6h-6z', 'M13 9h6v6h-6z', 'node'],
  algorithm: ['M5 18H9v-4h5v-4h5V6h8', 'M23 4l4 2-3 4', 'signal'],
  error: ['M16 4L28 20H4z', 'M16 10v4m0 2h.1', 'alert'],
  program: ['M4 6h24v15H4z', 'M12 10l7 4-7 4z', 'terminal'],
};
export default function ResultSignal({ type }) {
  const [outline, detail, mode] = signals[type] ?? signals.concept;
  return (
    <span className={'result-signal result-signal--' + mode} aria-hidden="true">
      <svg viewBox="0 0 32 24" shapeRendering="crispEdges" fill="none" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        <path className="result-signal__outline" d={outline}/>
        <path className="result-signal__detail" d={detail}/>
      </svg>
    </span>
  );
}

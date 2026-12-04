/**
 * Render literal, case-insensitive matches as React text nodes. C expressions
 * and indexed labels are never interpreted as HTML.
 */
export default function SearchHighlight({ text = '', query = '', snippet = false }) {
  const term = query.trim();
  const literal = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = literal ? new RegExp('(' + literal + ')', 'iu') : null;
  const first = pattern?.exec(text);
  const start = snippet && first ? Math.max(0, first.index - 40) : 0;
  const end = !snippet ? text.length : first
    ? Math.min(text.length, first.index + first[0].length + 80)
    : Math.min(text.length, 160);
  const visible = text.slice(start, end);
  const parts = pattern ? visible.split(pattern) : [visible];
  return <>
    {start > 0 && '…'}
    {parts.map((part, index) => index % 2
      ? <mark key={index} className="search-match">{part}</mark>
      : part)}
    {end < text.length && '…'}
  </>;
}

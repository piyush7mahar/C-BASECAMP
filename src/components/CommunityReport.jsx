import { useEffect, useId, useRef, useState } from 'react';
import { communityRpc, formatUsername } from '../utils/community.js';
import '../styles/message-pages.css';

const MAX_REPORT_DETAILS = 1000;
const REASONS = [['spam', 'Spam'], ['harassment', 'Harassment'], ['impersonation', 'Impersonation'], ['other', 'Other']];
const showError = (error, fallback) => typeof error?.message === 'string' && error.message ? error.message : fallback;

export default function CommunityReport({ username, onClose, onReported }) {
  const id = useId();
  const refs = useRef({ pending: false, mounted: true });
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    refs.current.mounted = true;
    const state = refs.current;
    return () => { state.mounted = false; };
  }, []);
  async function submit(event) {
    event.preventDefault();
    if (refs.current.pending || !REASONS.some(([value]) => value === reason)) return;
    refs.current.pending = true;
    setBusy(true);
    setError('');
    try {
      await communityRpc('community_report', { p_username: username, p_reason: reason, p_details: details.trim() });
      if (refs.current.mounted) onReported?.();
    } catch (failure) {
      if (refs.current.mounted) setError(showError(failure, 'Could not send the report. Try again.'));
    } finally {
      refs.current.pending = false;
      if (refs.current.mounted) setBusy(false);
    }
  }
  return <form className="cm-report" onSubmit={submit} aria-labelledby={id + '-title'}>
    <h3 id={id + '-title'}>Report {formatUsername(username)}</h3>
    <p>Your report is private. Do not include passwords, email addresses, or other sensitive information.</p>
    <label htmlFor={id + '-reason'}>Reason</label>
    <select id={id + '-reason'} required value={reason} disabled={busy} onChange={(e) => setReason(e.target.value)}>
      <option value="">Select a reason</option>
      {REASONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
    <label htmlFor={id + '-details'}>More details (optional)</label>
    <textarea id={id + '-details'} rows={3} maxLength={MAX_REPORT_DETAILS} value={details} disabled={busy}
      onChange={(e) => setDetails(e.target.value)} />
    {error && <p role="alert" className="cm-error">{error}</p>}
    <div className="cm-actions">
      <button className="cm-button cm-primary" type="submit" disabled={busy || !reason}>{busy ? 'Sending report…' : 'Send report'}</button>
      <button className="cm-button" type="button" disabled={busy} onClick={onClose}>Cancel report</button>
    </div>
  </form>;
}


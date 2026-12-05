import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthProvider.jsx';
import { loadSupabaseClient } from '../auth/supabaseClient.js';

import { normalizeUsername } from './communityUsername.js';
export { normalizeUsername, formatUsername, profilePath } from './communityUsername.js';

export const COMMUNITY_UNAVAILABLE = 'Community is unavailable right now. You can still use all C lessons.';
const safeMessages = {
  not_signed_in: 'Log in to continue.',
  sign_in_required: 'Log in to continue.',
  profile_missing: 'Your profile is not ready. Try reloading, or return to Account.',
  username_required: 'Choose a Community username to continue.',
  username_reserved: 'That username is reserved. Try another.',
  owner_binding_required: 'Your owner username needs to be assigned once using your existing Auth UID. See COMMUNITY-SETUP.md.',
  username_taken: 'That username is already taken. Try another.',
  username_already_claimed: 'Your username has already been set. To change it, go to Account.',
  username_change_cooldown: 'You can change your username once every 7 days.',
  username_changed_elsewhere: 'Your username changed in another tab. Refresh Account before trying again.',
  owner_account_protected: 'This action is not available for the C Basecamp owner.',
  delete_confirmation_required: 'Type DELETE to confirm.',
  delete_fresh_login_required: 'Your five-minute verification window ended. Sign in again to continue.',
  delete_storage_owned: 'This account owns uploaded files. Contact C Basecamp before deleting it.',
  invalid_username: 'Use 3–24 letters, numbers, or underscores. Start and end with a letter or number.',
  conversation_unavailable: 'This conversation is unavailable or cannot receive messages.',
  user_unavailable: 'That learner is unavailable.',
  owner_block_unavailable: 'The official account cannot be newly blocked. You can still report it or set Who can message me to Nobody.',
  invalid_user: 'Choose a valid learner and try again.',
  follow_unavailable: 'You can’t follow this learner right now.',
  invalid_follow_privacy: 'Choose Everyone or Approval required.',
  follow_request_limited: 'A follow request can’t be sent right now. Try again later.',
  invalid_follow: 'You can only follow another learner with a public profile.',
  community_retry_transaction: 'Try that Community action again.',
  conversation_rate_limit: 'You have started several new chats. Try again later.',
  invalid_message: 'Enter a message of 1 to 2,000 characters.',
  invalid_message_cursor: 'Could not load older messages. Reload this conversation.',
  invalid_privacy: 'Choose Everyone or Nobody.',
  invalid_report: 'Choose a report reason and keep your details within the limit.',
  message_rate_limit: 'You’re sending too quickly. Wait a moment and try again.',
  report_rate_limit: 'You’ve submitted several reports. Try again later.',
};
const codeMessages = {
  '23505': 'That name or action already exists.',
  '42501': 'This action is not available for your account.',
  '22023': 'Check the information you entered and try again.',
  '28000': 'Log in to continue.',
  '57014': COMMUNITY_UNAVAILABLE,
  'PGRST202': COMMUNITY_UNAVAILABLE,
  'PGRST205': COMMUNITY_UNAVAILABLE,
};

export async function communityRpc(name, params = {}) {
  const client = await loadSupabaseClient().catch(() => null);
  if (!client?.rpc) throw new Error(COMMUNITY_UNAVAILABLE);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  let response;
  try {
    const request = client.rpc(name, params);
    response = await (typeof request.abortSignal === 'function' ? request.abortSignal(controller.signal) : request);
  } catch {
    throw new Error(COMMUNITY_UNAVAILABLE);
  } finally {
    clearTimeout(timer);
  }
  if (!response || response.error || controller.signal.aborted) {
    const error = response?.error;
    const preferred = Object.prototype.hasOwnProperty.call(safeMessages, error?.message) && safeMessages[error.message];
    const byCode = Object.prototype.hasOwnProperty.call(codeMessages, error?.code) && codeMessages[error.code];
    throw new Error(preferred || byCode || COMMUNITY_UNAVAILABLE);
  }
  return response.data;
}

/** Keep a private lookup tied to the currently signed-in account; never cache it in storage. */
export function useMyUsername() {
  const { status, user } = useAuth();
  const uid = status === 'ready' ? user?.id : undefined;
  const [value, setValue] = useState(null);
  const [revision, setRevision] = useState(0);
  const refresh = useCallback((savedUsername) => {
    const confirmed = normalizeUsername(savedUsername);
    setValue(confirmed && uid ? { uid, username: confirmed, error: '' } : null);
    setRevision((v) => v + 1);
  }, [uid]);
  useEffect(() => {
    if (!uid) {
      setValue(null);
      return undefined;
    }
    let current = true;
    communityRpc('community_my_username').then((data) => {
      if (current) setValue({ uid, username: normalizeUsername(data), error: '' });
    }, (error) => {
      if (current) setValue({ uid, username: '', error: error.message });
    });
    return () => { current = false; };
  }, [uid, revision]);
  const fresh = Boolean(uid && value?.uid === uid);
  return {
    username: fresh ? value.username : '',
    loading: status === 'loading' || Boolean(uid && !fresh),
    error: fresh ? value.error : '',
    refresh,
  };
}

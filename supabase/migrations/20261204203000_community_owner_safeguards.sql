-- Apply after the new notifications and follows migrations.
-- Preserve existing owner binding and all existing table/RPC grants.
begin;

create function basecamp_private.is_bound_creator(p_user uuid)
returns boolean
language sql stable set search_path = ''
as $$
  select exists (select 1 from public.profiles p where p.id = p_user
    and basecamp_private.community_role(p.id, p.role) = 'owner');
$$;
revoke all on function basecamp_private.is_bound_creator(uuid) from public, anon, authenticated;

create function community_dm_internal.inbox_closed(p_user uuid)
returns boolean
language sql stable set search_path = ''
as $$
  select exists (select 1 from public.community_dm_privacy p
    where p.user_id = p_user and p.inbox_policy = 'nobody');
$$;
revoke all on function community_dm_internal.inbox_closed(uuid) from public, anon, authenticated;

create or replace function public.community_open_conversation(p_username text)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_actor uuid := community_dm_internal.viewer(true);
  v_peer uuid := community_dm_internal.resolve_user(p_username, v_actor);
  v_id uuid;
  v_low uuid := least(v_actor, v_peer);
  v_high uuid := greatest(v_actor, v_peer);
begin
  perform community_dm_internal.lock_accounts(v_actor, v_peer);

  -- All checks are after taking the same account locks used by policy and
  -- block mutations. Check block before returning even an existing thread.
  if community_dm_internal.blocked(v_actor, v_peer) then
    raise exception using errcode = '42501', message = 'conversation_unavailable';
  end if;
  -- The bound creator never gets an inbound-privacy exception, even for
  -- existing threads. Other users retain their existing messaging behavior.
  if basecamp_private.is_bound_creator(v_actor) and community_dm_internal.inbox_closed(v_peer) then
    raise exception using errcode = '42501', message = 'conversation_unavailable';
  end if;
  select c.id into v_id from public.community_dm_conversations c
  where c.user_low = v_low and c.user_high = v_high;
  if v_id is not null then return v_id; end if;

  if community_dm_internal.inbox_closed(v_peer) then
    raise exception using errcode = '42501', message = 'conversation_unavailable';
  end if;
  if exists (
    select 1 from public.community_dm_conversations c
    where c.created_by = v_actor and c.created_at >= clock_timestamp() - interval '1 hour'
    offset 29 limit 1
  ) then
    raise exception using errcode = 'PT429', message = 'conversation_rate_limit';
  end if;

  insert into public.community_dm_conversations (user_low, user_high, created_by)
  values (v_low, v_high, v_actor) returning id into v_id;

  insert into public.community_dm_members (conversation_id, user_id)
  values (v_id, v_low), (v_id, v_high);
  return v_id;
end;
$$;

create or replace function public.community_send(p_conversation_id uuid, p_body text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_actor uuid := community_dm_internal.viewer(true);
  v_peer uuid := community_dm_internal.other_member(p_conversation_id, v_actor);
  v_id bigint;
  v_body text;
begin
  -- Bound hostile payloads before running text normalization.
  if p_body is null or char_length(p_body) > 4000 then
    raise exception using errcode = '22023', message = 'invalid_message';
  end if;
  v_body := btrim(p_body, U&'\0009\000A\000B\000C\000D\0020\0085\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\200B\2028\2029\202F\205F\3000\FEFF');
  if char_length(v_body) not between 1 and 2000 then
    raise exception using errcode = '22023', message = 'invalid_message';
  end if;

  perform community_dm_internal.lock_accounts(v_actor, v_peer);
  if community_dm_internal.blocked(v_actor, v_peer) then
    raise exception using errcode = '42501', message = 'conversation_unavailable';
  end if;

  if basecamp_private.is_bound_creator(v_actor) and community_dm_internal.inbox_closed(v_peer) then
    raise exception using errcode = '42501', message = 'conversation_unavailable';
  end if;
  -- Ordinary existing chats retain the original privacy rules.
  -- The actor's lock serializes this cap across every conversation.
  if exists (
    select 1 from public.community_dm_messages m
    where m.sender_id = v_actor and m.created_at >= clock_timestamp() - interval '1 minute'
    offset 23 limit 1
  ) then
    raise exception using errcode = 'PT429', message = 'message_rate_limit';
  end if;

  insert into public.community_dm_messages (conversation_id, sender_id, body)
  values (p_conversation_id, v_actor, v_body) returning id into v_id;
  return v_id::text;
end;
$$;

create or replace function public.community_set_block(p_username text, p_blocked boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_actor uuid := community_dm_internal.viewer(true);
  v_peer uuid := community_dm_internal.resolve_user(p_username, v_actor);
begin
  if p_blocked is null then
    raise exception using errcode = '22023', message = 'invalid_user';
  end if;
  perform community_dm_internal.lock_accounts(v_actor, v_peer);
  if p_blocked then
    if basecamp_private.is_bound_creator(v_peer) then
      raise exception using errcode = '42501', message = 'owner_block_unavailable';
    end if;
    insert into public.community_dm_blocks (blocker_id, blocked_id) values (v_actor, v_peer)
    on conflict do nothing;
    -- Block and follow mutations share the same account-pair locks.
    delete from public.community_follows f
    where (f.follower_id = v_actor and f.followed_id = v_peer)
       or (f.follower_id = v_peer and f.followed_id = v_actor);
    perform basecamp_private.clear_follow_request_notice(v_actor, v_peer);
    perform basecamp_private.clear_follow_request_notice(v_peer, v_actor);
  else
    delete from public.community_dm_blocks b where b.blocker_id = v_actor and b.blocked_id = v_peer;
  end if;
end;
$$;

-- Keep legacy blocks intact; the learner may still remove one they set.
-- Do not change reports or let either follows or reports alter trusted roles.
commit;

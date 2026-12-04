-- In-app notifications only. Apply after the identity and messaging migrations,
-- before follow requests. Do not re-run either prior migration.
begin;

create sequence public.community_notice_event_order as bigint;

create table public.community_notice_events (
  id bigint generated always as identity primary key,
  event_id bigint not null default nextval('public.community_notice_event_order'::regclass),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('new_message', 'follow_request', 'follow_accepted', 'new_follower')),
  conversation_id uuid references public.community_dm_conversations(id) on delete cascade,
  latest_message_id bigint,
  created_at timestamptz not null default clock_timestamp(),
  read_at timestamptz,
  constraint community_notice_no_self check (recipient_id <> actor_id),
  constraint community_notice_entity_shape check (
    (kind = 'new_message' and conversation_id is not null and latest_message_id is not null and latest_message_id > 0)
    or
    (kind <> 'new_message' and conversation_id is null and latest_message_id is null)
  )
);

alter sequence public.community_notice_event_order owned by public.community_notice_events.event_id;
create unique index community_notice_dm_key on public.community_notice_events (recipient_id, conversation_id)
  where kind = 'new_message';
create unique index community_notice_follow_key on public.community_notice_events (recipient_id, actor_id, kind)
  where conversation_id is null;
create index community_notice_feed on public.community_notice_events (recipient_id, event_id desc);
create index community_notice_unread_feed on public.community_notice_events (recipient_id, event_id desc)
  where read_at is null;
create index community_notice_actor_fkey on public.community_notice_events (actor_id);
create index community_notice_conversation_fkey on public.community_notice_events (conversation_id)
  where conversation_id is not null;
create index community_notice_read_retention on public.community_notice_events (read_at, id)
  where kind in ('follow_accepted', 'new_follower') and read_at is not null;
create index community_notice_recipient_retention on public.community_notice_events (recipient_id, read_at, id)
  where kind in ('follow_accepted', 'new_follower') and read_at is not null;

alter table public.community_notice_events enable row level security;
-- Default deny: the browser cannot read, write, or forge rows or issue a sequence value.
revoke all on table public.community_notice_events from public, anon, authenticated;
revoke all on sequence public.community_notice_events_id_seq, public.community_notice_event_order
  from public, anon, authenticated;

-- Called only by transition-checked follow RPCs. A follow event uses an
-- upsert rather than growing on repeated state changes by the same two users.
create function basecamp_private.emit_follow_notice(p_recipient uuid, p_actor uuid, p_kind text)
returns void
language plpgsql
volatile
set search_path = ''
as $$
begin
  if p_kind is null or p_kind not in ('follow_request', 'follow_accepted', 'new_follower') then
    raise exception using errcode = '22023', message = 'invalid_notification_type';
  end if;
  insert into public.community_notice_events as n (recipient_id, actor_id, kind)
  values (p_recipient, p_actor, p_kind)
  on conflict (recipient_id, actor_id, kind) where conversation_id is null
  do update set event_id = excluded.event_id, created_at = excluded.created_at, read_at = null;

  -- Opportunistic, tiny per-recipient cleanup; no cron or paid service.
  -- Unread notices, still-actionable requests and chat summaries are never pruned.
  with expired as (
    select history.id from public.community_notice_events history
    where history.recipient_id = p_recipient and history.kind in ('follow_accepted', 'new_follower')
      and history.read_at is not null and history.read_at < statement_timestamp() - interval '90 days'
    order by history.read_at, history.id limit 32 for update skip locked
  )
  delete from public.community_notice_events history using expired where history.id = expired.id;
end;
$$;

create function basecamp_private.clear_follow_request_notice(p_recipient uuid, p_actor uuid)
returns void
language sql
volatile
set search_path = ''
as $$
  delete from public.community_notice_events n
  where n.recipient_id = p_recipient and n.actor_id = p_actor and n.kind = 'follow_request';
$$;

-- The notification actor comes from the already-validated message row. Its
-- body is never copied to notifications. One row per recipient/conversation
-- is enough; the new event cursor sorts updated summaries back to the top.
create function basecamp_private.community_notice_on_message()
returns trigger
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_recipient uuid;
begin
  select case when c.user_low = new.sender_id then c.user_high else c.user_low end
  into v_recipient
  from public.community_dm_conversations c
  where c.id = new.conversation_id and new.sender_id in (c.user_low, c.user_high);
  if v_recipient is null then return new; end if;
  insert into public.community_notice_events as n
    (recipient_id, actor_id, kind, conversation_id, latest_message_id, created_at)
  values (v_recipient, new.sender_id, 'new_message', new.conversation_id, new.id, new.created_at)
  on conflict (recipient_id, conversation_id) where kind = 'new_message'
  do update set event_id = excluded.event_id, created_at = excluded.created_at,
    latest_message_id = excluded.latest_message_id, read_at = null
  where n.latest_message_id < excluded.latest_message_id;
  return new;
end;
$$;

create function basecamp_private.community_notice_on_dm_read()
returns trigger
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  -- An earlier message cursor must not clear a later received message.
  if new.last_read_id > old.last_read_id then
    update public.community_notice_events n set read_at = clock_timestamp()
    where n.recipient_id = new.user_id and n.conversation_id = new.conversation_id and n.kind = 'new_message'
      and n.read_at is null and n.latest_message_id <= new.last_read_id;
  end if;
  return new;
end;
$$;

revoke all on function basecamp_private.emit_follow_notice(uuid, uuid, text),
  basecamp_private.clear_follow_request_notice(uuid, uuid), basecamp_private.community_notice_on_message(),
  basecamp_private.community_notice_on_dm_read() from public, anon, authenticated;

-- Install both triggers before the one-time backfill; DDL locks hold against
-- concurrent table writes until this migration commits.
create trigger community_notice_message_inserted
  after insert on public.community_dm_messages for each row
  execute function basecamp_private.community_notice_on_message();
create trigger community_notice_dm_cursor_changed
  after update of last_read_id on public.community_dm_members for each row
  execute function basecamp_private.community_notice_on_dm_read();

insert into public.community_notice_events
  (recipient_id, actor_id, kind, conversation_id, latest_message_id, created_at)
select membership.user_id, latest.sender_id, 'new_message', membership.conversation_id, latest.id, latest.created_at
from public.community_dm_members membership
join public.community_dm_conversations c on c.id = membership.conversation_id
  and membership.user_id in (c.user_low, c.user_high)
join lateral (
  select m.id, m.sender_id, m.created_at
  from public.community_dm_messages m
  where m.conversation_id = membership.conversation_id and m.id > membership.last_read_id
    and m.sender_id <> membership.user_id and m.sender_id in (c.user_low, c.user_high)
  order by m.id desc limit 1
) latest on true
order by latest.id;

create function public.community_notifications(p_before_event_id bigint default null, p_unread_only boolean default false)
returns table (
  id text, event_id text, kind text, username text, display_name text, avatar_color text,
  role text, conversation_id uuid, created_at timestamptz, read_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_recipient uuid := community_dm_internal.viewer();
begin
  return query
  select n.id::text, n.event_id::text, n.kind, p.username,
    basecamp_private.community_display_name(p.display_name), p.avatar_color,
    basecamp_private.community_role(p.id, p.role), n.conversation_id, n.created_at, n.read_at
  from public.community_notice_events n
  join public.profiles p on p.id = n.actor_id and p.username is not null
  where n.recipient_id = v_recipient
    and (p_before_event_id is null or n.event_id < p_before_event_id)
    and (not coalesce(p_unread_only, false) or n.read_at is null)
  order by n.event_id desc limit 30;
end;
$$;

create function public.community_notification_count()
returns integer
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_recipient uuid := community_dm_internal.viewer();
begin
  return (
    select count(*)::integer from public.community_notice_events n
    join public.profiles p on p.id = n.actor_id and p.username is not null
    where n.recipient_id = v_recipient and n.read_at is null
  );
end;
$$;

create function public.community_mark_notification_read(p_notification_id bigint, p_event_id bigint default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_recipient uuid := community_dm_internal.viewer();
begin
  -- No error for a missing, stale or foreign ID; don't reveal if it exists.
  update public.community_notice_events n set read_at = clock_timestamp()
  where n.recipient_id = v_recipient and n.id = p_notification_id and n.read_at is null
    and (p_event_id is null or n.event_id = p_event_id);
end;
$$;

create function public.community_mark_all_notifications_read()
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_recipient uuid := community_dm_internal.viewer();
  v_cutoff bigint;
begin
  -- Serialize with legitimate writers for this recipient. Also cap by the
  -- visible sequence so updates cannot consume a newer event during a wait.
  perform community_dm_internal.lock_accounts(v_recipient);
  select max(n.event_id) into v_cutoff from public.community_notice_events n
  where n.recipient_id = v_recipient and n.read_at is null;
  update public.community_notice_events n set read_at = clock_timestamp()
  where n.recipient_id = v_recipient and n.read_at is null and n.event_id <= v_cutoff;
end;
$$;

revoke all on function public.community_notifications(bigint, boolean), public.community_notification_count(),
  public.community_mark_notification_read(bigint, bigint), public.community_mark_all_notifications_read()
  from public, anon, authenticated;
grant execute on function public.community_notifications(bigint, boolean), public.community_notification_count(),
  public.community_mark_notification_read(bigint, bigint), public.community_mark_all_notifications_read()
  to authenticated;

-- Optional SQL-Editor maintenance. Run in batches if needed; it never
-- deletes unread notices, pending requests, or conversation summaries.
create function basecamp_private.prune_read_follow_notices(p_batch integer default 1000)
returns integer
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_removed integer;
begin
  with expired as (
    select n.id from public.community_notice_events n
    where n.kind in ('follow_accepted', 'new_follower') and n.read_at is not null and n.read_at < statement_timestamp() - interval '90 days'
    order by n.read_at, n.id
    limit greatest(1, least(coalesce(p_batch, 1000), 5000))
    for update skip locked
  )
  delete from public.community_notice_events n using expired where n.id = expired.id;
  get diagnostics v_removed = row_count;
  return v_removed;
end;
$$;
revoke all on function basecamp_private.prune_read_follow_notices(integer) from public, anon, authenticated;

commit;

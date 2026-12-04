\set ON_ERROR_STOP on
\echo 'Community DB QA: synthetic fixtures only; rows roll back, test sequences may advance.'
begin isolation level read committed;
set local statement_timeout = '10s';
set local lock_timeout = '3s';

-- This SQL is intended only for the localhost-only runner. Its extra guard
-- rejects any database with existing users (including a forwarded live DB).
do $fixture_guard$
begin
  if current_user <> 'postgres' then
    raise exception 'Community QA needs the disposable local postgres role';
  end if;
  if pg_catalog.to_regclass('auth.users') is null
     or pg_catalog.to_regclass('public.profiles') is null
     or pg_catalog.to_regclass('public.community_dm_conversations') is null
     or pg_catalog.to_regclass('public.community_notice_events') is null
     or pg_catalog.to_regclass('public.community_follow_preferences') is null
     or pg_catalog.to_regprocedure('basecamp_private.is_bound_creator(uuid)') is null then
    raise exception 'Apply all current migrations to a fresh local Supabase database first';
  end if;
  if exists (select 1 from auth.users)
     or exists (select 1 from basecamp_private.community_owner_binding) then
    raise exception 'Refusing to create fixtures: this database has Auth users or an owner binding';
  end if;
end;
$fixture_guard$;

-- Materialize this session's temporary schema before defining helper functions.
create temporary table community_qa_sentinel (guard boolean) on commit drop;

create function pg_temp.check_ok(p_label text, p_ok boolean)
returns void language plpgsql security invoker set search_path = ''
as $$
begin
  if p_ok is distinct from true then
    raise exception 'Assertion failed: %', p_label;
  end if;
end;
$$;

create function pg_temp.check_rejected(
  p_label text, p_sql text, p_state text, p_message text default null
) returns void language plpgsql security invoker set search_path = ''
as $$
declare
  v_state text;
  v_message text;
begin
  begin
    execute p_sql;
  exception when others then
    get stacked diagnostics v_state = returned_sqlstate, v_message = message_text;
    if v_state <> p_state or (p_message is not null and v_message <> p_message) then
      raise exception '%: wanted % (%), received % (%)',
        p_label, p_state, p_message, v_state, v_message;
    end if;
    return;
  end;
  raise exception '%: an operation expected to be denied succeeded', p_label;
end;
$$;

create function pg_temp.qa_subject(p_id text)
returns void language plpgsql security invoker set search_path = ''
as $$
begin
  perform pg_catalog.set_config('request.jwt.claim.sub', p_id, true);
  perform pg_catalog.set_config('request.jwt.claims',
    pg_catalog.jsonb_build_object('sub', p_id, 'role', 'authenticated')::text, true);
end;
$$;

grant execute on function pg_temp.check_ok(text, boolean),
  pg_temp.check_rejected(text, text, text, text), pg_temp.qa_subject(text)
  to authenticated, anon;

-- No passwords, real emails, real privileges or real owner UID.
\set a '20000000-0000-4000-8000-000000000001'
\set b '20000000-0000-4000-8000-000000000002'
\set c '20000000-0000-4000-8000-000000000003'
\set d '20000000-0000-4000-8000-000000000004'
\set o '20000000-0000-4000-8000-000000000005'

insert into auth.users (id, aud, role, email, raw_app_meta_data, raw_user_meta_data)
values (:'a', 'authenticated', 'authenticated', 'a@example.invalid', '{"provider":"email"}', '{"display_name":"QA Alpha"}'),
       (:'b', 'authenticated', 'authenticated', 'b@example.invalid', '{"provider":"email"}', '{"display_name":"private-name@example.invalid","role":"owner"}'),
       (:'c', 'authenticated', 'authenticated', 'c@example.invalid', '{"provider":"email"}', '{"display_name":"QA Third"}'),
       (:'d', 'authenticated', 'authenticated', 'd@example.invalid', '{"provider":"email"}', '{"display_name":"QA Fourth"}'),
       (:'o', 'authenticated', 'authenticated', 'o@example.invalid', '{"provider":"email"}', '{"display_name":"QA Owner"}');

select pg_temp.check_ok('Auth triggers seeded five profiles', (select count(*) = 5 from public.profiles));
select pg_temp.check_ok('Profiles did not originate public usernames from email',
  not exists (select 1 from public.profiles where username is not null));
select pg_temp.check_ok('User metadata cannot grant ownership',
  (select role = 'learner' from public.profiles where id = :'b'));

\echo 'Checking profile grants, normalization, reserved names and immutable identity'
set local role authenticated;
select pg_temp.qa_subject(:'a');
select pg_temp.check_ok('A reads only the A private profile',
  (select count(*) = 1 and pg_catalog.bool_and(id = :'a'::uuid) from public.profiles));
select pg_temp.check_rejected('Learner cannot write their trusted role',
  'update public.profiles set role = ''owner''', '42501');
select pg_temp.check_rejected('Learner cannot write username directly',
  'update public.profiles set username = ''other_name''', '42501');
select pg_temp.check_rejected('Learner cannot claim the owner handle before binding',
  'select public.community_claim_username(''HyUn_DyO'')', 'P0001', 'username_reserved');
select pg_temp.check_rejected('Nonowner cannot perform owner binding',
  pg_catalog.format('select basecamp_private.bind_community_owner(%L::uuid)', :'a'), '42501');
select pg_temp.check_ok('Mixed-case claim normalizes to lowercase',
  public.community_claim_username('Test_User') = 'test_user');
select pg_temp.check_rejected('A cannot change their claimed username',
  'select public.community_claim_username(''new_login'')', 'P0001', 'username_already_claimed');
select pg_temp.check_ok('Display-name edit requires no username change',
  (select username = 'test_user' from public.profiles));
update public.profiles set display_name = 'QA Alpha Revised';
select pg_temp.check_ok('Editable display name did not change the username',
  (select display_name = 'QA Alpha Revised' and username = 'test_user' from public.profiles));

select pg_temp.qa_subject(:'b');
select pg_temp.check_rejected('Reserved system handles are blocked: ' || v,
  pg_catalog.format('select public.community_claim_username(%L)', v), 'P0001', 'username_reserved')
from pg_catalog.unnest(array[
  'admin','administrator','Owner','moderator','support','help','staff','official',
  'CBASECAMP','c_basecamp','basecamp','system','root','Hyun_Dyo'
]) as v;
select pg_temp.check_rejected('Invalid handles are blocked: ' || v,
  pg_catalog.format('select public.community_claim_username(%L)', v), 'P0001', 'invalid_username')
from pg_catalog.unnest(array[
  'ab','_valid','valid_','a b','@ab','éabc','https://test','bad' || pg_catalog.chr(10),
  pg_catalog.repeat('a', 25)
]) as v;
select pg_temp.check_rejected('Case-insensitive collision ' || v,
  pg_catalog.format('select public.community_claim_username(%L)', v), 'P0001', 'username_taken')
from pg_catalog.unnest(array['test_user','TEST_USER','Test_User']) as v;
select pg_temp.check_ok('B can claim a distinct valid username',
  public.community_claim_username('Test_Peer') = 'test_peer');

select pg_temp.qa_subject(:'c');
select pg_temp.check_ok('C can claim a distinct valid username',
  public.community_claim_username('Test_Third') = 'test_third');
select pg_temp.qa_subject(:'d');
select pg_temp.check_ok('D can claim a distinct valid username',
  public.community_claim_username('4Test_Fourth') = '4test_fourth');

reset role;
update public.profiles set role = 'owner' where id = :'o';
set local role authenticated;
select pg_temp.qa_subject(:'o');
select pg_temp.check_rejected('Unbound trusted owner cannot claim an unrelated username',
  'select public.community_claim_username(''different_handle'')', 'P0001', 'owner_binding_required');
reset role;
select pg_temp.check_ok('Admin binds the synthetic trusted profile exactly once',
  basecamp_private.bind_community_owner(:'o'::uuid) = 'hyun_dyo');
select pg_temp.check_ok('Admin replay of the same binding is safe',
  basecamp_private.bind_community_owner(:'o'::uuid) = 'hyun_dyo');
-- Simulate a second privileged profile that is not the bound public creator.
update public.profiles set role = 'owner' where id = :'d';
select pg_temp.check_ok('Only admin can bind synthetic verified owner',
  (select username = 'hyun_dyo' and role = 'owner' from public.profiles where id = :'o'));
select pg_temp.check_ok('No other profile exposes owner handle',
  (select count(*) = 1 from public.profiles where username = 'hyun_dyo'));

set local role anon;
select pg_temp.check_rejected('Anonymous has no private-profile read grant',
  'select * from public.profiles', '42501');
select pg_temp.check_rejected('Anonymous cannot claim usernames',
  'select public.community_claim_username(''anon_name'')', '42501');
select pg_temp.check_ok('Anonymous public profile projection contains only permitted fields',
  (select pg_catalog.array_agg(k order by k) = array['avatar_color','display_name','role','username']
   from public.community_profile('HYUN_DYO') p
   cross join lateral pg_catalog.jsonb_object_keys(pg_catalog.to_jsonb(p)) as k));
select pg_temp.check_ok('Case-normalized owner profile exposes trusted role',
  (select count(*) = 1 and pg_catalog.bool_and(username = 'hyun_dyo' and role = 'owner')
   from public.community_profile('Hyun_Dyo')));
select pg_temp.check_ok('An unbound user is never a public owner even with a trusted-role row',
  (select count(*) = 1 and pg_catalog.bool_and(username = '4test_fourth' and role = 'learner')
   from public.community_profile('4TEST_FOURTH')));
select pg_temp.check_ok('Public lookup does not expose a learner email-shaped display name',
  (select count(*) = 1 and pg_catalog.bool_and(display_name not like '%@%' and role = 'learner')
   from public.community_profile('Test_Peer')));

set local role authenticated;
select pg_temp.qa_subject(:'a');
select pg_temp.check_ok('Normal learner finds verified owner by mixed-case prefix',
  (select count(*) = 1 and pg_catalog.bool_and(username = 'hyun_dyo' and role = 'owner')
   from public.community_search('HyUn')));
select pg_temp.check_ok('Blank search cannot list usernames',
  not exists (select 1 from public.community_search('')));
select pg_temp.check_ok('Display-name search finds the renamed user',
  exists (select 1 from public.community_search('qa alpha') where username = 'test_user'));
select pg_temp.check_ok('Normal learner search does not confer the owner role',
  not exists (select 1 from public.community_search('test_') where role = 'owner'));

\echo 'Checking anonymous/learner table grants and anonymous RPC denial'
select pg_temp.check_ok('Every private table has row level security enabled',
  (select pg_catalog.count(*) = 6 and pg_catalog.bool_and(c.relrowsecurity)
   from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relname in (
     'community_dm_conversations','community_dm_members','community_dm_messages',
     'community_dm_privacy','community_dm_blocks','community_dm_reports'
   )));
select pg_temp.check_ok('No anonymous or authenticated raw reads/writes on private tables',
  not exists (
    select 1 from pg_catalog.unnest(array['anon','authenticated']) as r
    cross join pg_catalog.unnest(array[
      'community_dm_conversations','community_dm_members','community_dm_messages',
      'community_dm_privacy','community_dm_blocks','community_dm_reports'
    ]) as t
    cross join pg_catalog.unnest(array['SELECT','INSERT','UPDATE','DELETE']) as p
    where pg_catalog.has_table_privilege(r::name, 'public.' || t, p)
  ));
set local role anon;
select pg_temp.check_rejected('Anonymous cannot list direct messages',
  'select * from public.community_conversations()', '42501');
select pg_temp.check_rejected('Anonymous cannot open a conversation',
  'select public.community_open_conversation(''hyun_dyo'')', '42501');
select pg_temp.check_rejected('Anonymous lookup is exact, not a learner directory',
  'select * from public.community_search(''hyun'')', '42501');

\echo 'Checking two-way messaging, projection, blocked direct writes and C isolation'
set local role authenticated;
select pg_temp.qa_subject(:'a');
select pg_temp.check_rejected('Cannot open a chat with self',
  'select public.community_open_conversation(''test_user'')', '22023', 'user_unavailable');
select public.community_open_conversation('Test_Peer')::text as ab_id \gset
select public.community_send(:'ab_id'::uuid, '  QA A first  ') as a_msg \gset
select pg_temp.check_ok('A reads own trimmed message, with no peer unread yet',
  (select count(*) = 1 and pg_catalog.bool_and(own and body = 'QA A first')
   from public.community_messages(:'ab_id')));
select pg_temp.check_ok('DM list masks peer email-shaped display name',
  (select count(*) = 1 and pg_catalog.bool_and(display_name not like '%@%' and username = 'test_peer'
     and role = 'learner' and not unread)
   from public.community_conversations() where conversation_id = :'ab_id'::uuid));
select pg_temp.check_ok('DM list exposes conversation ID but not private account identifiers',
  (select pg_catalog.array_agg(k order by k) =
    array['avatar_color','conversation_id','display_name','last_at','last_body','role','unread','username']
   from public.community_conversations() x
   cross join lateral pg_catalog.jsonb_object_keys(pg_catalog.to_jsonb(x)) as k
   where x.conversation_id = :'ab_id'::uuid));
select pg_temp.check_rejected('A cannot specify B as message author via a direct write',
  pg_catalog.format('insert into public.community_dm_messages(conversation_id,sender_id,body) values (%L,%L,%L)',
    :'ab_id', :'b', 'forbidden synthetic write'), '42501');
select pg_temp.check_rejected('A cannot edit existing messages through the raw table',
  pg_catalog.format('update public.community_dm_messages set body = %L where id = %L',
    'forbidden synthetic edit', :'a_msg'), '42501');
select pg_temp.check_rejected('All-whitespace message', pg_catalog.format(
  'select public.community_send(%L,%L)', :'ab_id', ' ' || pg_catalog.chr(10) || pg_catalog.chr(9)),
  '22023', 'invalid_message');
select pg_temp.check_rejected('Overlong message', pg_catalog.format(
  'select public.community_send(%L, pg_catalog.repeat(%L,2001))', :'ab_id', 'x'),
  '22023', 'invalid_message');

select pg_temp.qa_subject(:'b');
select pg_temp.check_ok('Reverse open uses the same unique conversation',
  public.community_open_conversation('TEST_USER') = :'ab_id'::uuid);
select pg_temp.check_ok('B sees A’s first message marked incoming',
  (select count(*) = 1 and pg_catalog.bool_and(not own and body = 'QA A first')
   from public.community_messages(:'ab_id')));
select pg_temp.check_ok('Message projection omits sender/participant UIDs',
  (select pg_catalog.array_agg(k order by k) = array['body','created_at','id','own']
   from public.community_messages(:'ab_id') m
   cross join lateral pg_catalog.jsonb_object_keys(pg_catalog.to_jsonb(m)) as k));
select pg_temp.check_ok('Incoming message sets B unread',
  (select unread from public.community_conversations() where conversation_id = :'ab_id'));
select public.community_mark_read(:'ab_id', :'a_msg'::bigint);
select pg_temp.check_ok('Read marker clears B’s unread',
  (select not unread from public.community_conversations() where conversation_id = :'ab_id'));
select public.community_send(:'ab_id', 'QA B reply') as b_msg \gset

select pg_temp.qa_subject(:'a');
select pg_temp.check_ok('A sees B’s reply and unread',
  exists (select 1 from public.community_messages(:'ab_id') where id = :'b_msg' and not own)
  and (select unread from public.community_conversations() where conversation_id = :'ab_id'));
select pg_temp.check_ok('Known cursor returns only older messages in this conversation',
  (select count(*) = 1 and pg_catalog.bool_and(id = :'a_msg' and own)
   from public.community_messages(:'ab_id', :'b_msg'::bigint)));

select pg_temp.qa_subject(:'c');
select pg_temp.check_ok('C’s conversation list does not include A/B data',
  not exists (select 1 from public.community_conversations()));
select pg_temp.check_rejected('C cannot read A/B messages by conversation ID',
  pg_catalog.format('select * from public.community_messages(%L)', :'ab_id'),
  '42501', 'conversation_unavailable');
select pg_temp.check_rejected('C cannot send into A/B chat by conversation ID',
  pg_catalog.format('select public.community_send(%L,%L)', :'ab_id', 'forbidden synthetic message'),
  '42501', 'conversation_unavailable');
select pg_temp.check_rejected('C cannot mark A/B messages read',
  pg_catalog.format('select public.community_mark_read(%L,%L)', :'ab_id', :'a_msg'),
  '42501', 'conversation_unavailable');
select pg_temp.check_rejected('C cannot add themselves to arbitrary membership',
  pg_catalog.format('insert into public.community_dm_members(conversation_id,user_id) values (%L,%L)',
    :'ab_id', :'c'), '42501');

select pg_temp.qa_subject(:'a');
select public.community_open_conversation('HYUN_DYO')::text as owner_chat \gset
select pg_temp.check_ok('Learner sees trusted owner badge data in conversation identity',
  (select count(*) = 1 and pg_catalog.bool_and(username = 'hyun_dyo' and role = 'owner')
   from public.community_conversations() where conversation_id = :'owner_chat'::uuid));

\echo 'Checking privacy, existing-history policy, blocks and private reports'
select pg_temp.qa_subject(:'b');
select pg_temp.check_ok('Default message privacy is Everyone',
  public.community_privacy() = 'everyone');
select public.community_set_privacy('nobody');
select pg_temp.check_ok('B can read their selected policy', public.community_privacy() = 'nobody');
select pg_temp.qa_subject(:'c');
select pg_temp.check_ok('B’s privacy setting is not C’s',
  public.community_privacy() = 'everyone');
select pg_temp.check_rejected('Nobody rejects a new inbound conversation',
  'select public.community_open_conversation(''test_peer'')', '42501', 'conversation_unavailable');
select pg_temp.qa_subject(:'a');
select pg_temp.check_ok('Nobody allows A to reopen existing history as documented',
  public.community_open_conversation('test_peer') = :'ab_id'::uuid);
select public.community_send(:'ab_id', 'QA existing conversation allowed') as privacy_msg \gset

select public.community_set_block('test_peer', true);
select pg_temp.check_ok('Own block list masks private peer identity fields',
  (select count(*) = 1 and pg_catalog.bool_and(username = 'test_peer' and display_name not like '%@%' and role = 'learner')
   from public.community_blocked()));
select pg_temp.qa_subject(:'b');
select pg_temp.check_ok('B cannot read A’s block list',
  not exists (select 1 from public.community_blocked()));
select pg_temp.check_ok('B retains existing chat history after block',
  (select count(*) = 3 from public.community_messages(:'ab_id')));
select pg_temp.check_rejected('Blocked B cannot open even an existing chat via RPC',
  'select public.community_open_conversation(''test_user'')', '42501', 'conversation_unavailable');
select pg_temp.check_rejected('Blocked B cannot send directly through the message RPC',
  pg_catalog.format('select public.community_send(%L,%L)', :'ab_id', 'forbidden blocked message'),
  '42501', 'conversation_unavailable');
select pg_temp.qa_subject(:'a');
select pg_temp.check_rejected('A also cannot send while their block is active',
  pg_catalog.format('select public.community_send(%L,%L)', :'ab_id', 'forbidden blocked message'),
  '42501', 'conversation_unavailable');
select public.community_set_block('test_peer', false);

select pg_temp.qa_subject(:'d');
select public.community_set_block('test_peer', true);
select pg_temp.qa_subject(:'b');
select pg_temp.check_rejected('Digit-leading D’s block also prevents a new inbound chat',
  'select public.community_open_conversation(''4TEST_FOURTH'')', '42501', 'conversation_unavailable');
select public.community_send(:'ab_id', 'QA send after unblock') as unblocked_msg \gset

select pg_temp.qa_subject(:'a');
select public.community_report('test_peer', 'spam', '  QA private fixture report  ');
select pg_temp.check_rejected('Reporter cannot browse private reports',
  'select * from public.community_dm_reports', '42501');
select pg_temp.check_rejected('Unknown report reason fails',
  'select public.community_report(''test_peer'',''not-valid'',''fixture'')', '22023', 'invalid_report');
select pg_temp.qa_subject(:'b');
select pg_temp.check_rejected('Report subject cannot see reports about them',
  'select * from public.community_dm_reports', '42501');

\echo 'Verifying authorship, report storage and send-rate limits'
reset role;
select pg_temp.check_ok('Author derives from each session, not caller-supplied IDs',
  (select sender_id = :'a'::uuid from public.community_dm_messages where id = :'a_msg'::bigint)
  and (select sender_id = :'b'::uuid from public.community_dm_messages where id = :'b_msg'::bigint));
select pg_temp.check_ok('Private report is linked to actual actor/subject and remains pending',
  (select count(*) = 1 and pg_catalog.bool_and(reporter_id = :'a'::uuid and reported_user_id = :'b'::uuid
     and reason = 'spam' and status = 'pending' and details = 'QA private fixture report')
   from public.community_dm_reports));
select 24 - count(*) as qa_rate_fill from public.community_dm_messages
where sender_id = :'a'::uuid and created_at >= pg_catalog.clock_timestamp() - interval '1 minute' \gset

set local role authenticated;
select pg_temp.qa_subject(:'a');
select public.community_send(:'ab_id'::uuid, 'QA rate fixture ' || n::text)
from pg_catalog.generate_series(1, :'qa_rate_fill'::int) as n;
select pg_temp.check_rejected('25th message in a rolling minute is rejected',
  pg_catalog.format('select public.community_send(%L,%L)', :'ab_id', 'forbidden over-rate fixture'),
  'PT429', 'message_rate_limit');

reset role;
\echo 'Checking bound Owner messaging restrictions, private notifications and reports'
select pg_temp.check_ok('Notification table enables row-level security',
  (select c.relrowsecurity from pg_catalog.pg_class c
   where c.oid = 'public.community_notice_events'::regclass));
set local role anon;
select pg_catalog.set_config('request.jwt.claim.sub', '', true);
select pg_catalog.set_config('request.jwt.claims', '{}', true);
select pg_temp.check_rejected('Anonymous cannot read notifications by RPC',
  'select * from public.community_notifications()', '42501');
set local role authenticated;
select pg_temp.qa_subject(:'a');
select pg_temp.check_rejected('A cannot create fake trusted notifications',
  'insert into public.community_notice_events default values', '42501');
select pg_temp.check_rejected('A cannot access notification rows through the raw table',
  'select * from public.community_notice_events', '42501');
select pg_temp.check_rejected('A cannot force-update unread or ownership fields',
  'update public.community_notice_events set read_at = pg_catalog.now()', '42501');

select pg_temp.check_rejected('Learner cannot block the bound Owner through the RPC',
  'select public.community_set_block(''HYUN_DYO'', true)', '42501', 'owner_block_unavailable');
select pg_temp.check_ok('Rejected Owner block created no block entry',
  not exists (select 1 from public.community_blocked() where username = 'hyun_dyo'));
select public.community_set_privacy('nobody');
select pg_temp.qa_subject(:'o');
select pg_temp.check_rejected('Owner cannot start a new chat to Nobody',
  'select public.community_open_conversation(''test_peer'')',
  '42501', 'conversation_unavailable');
select pg_temp.check_rejected('Owner cannot reopen an existing incoming chat to Nobody',
  'select public.community_open_conversation(''test_user'')',
  '42501', 'conversation_unavailable');
select pg_temp.check_rejected('Owner cannot send to Nobody even in an existing chat',
  pg_catalog.format('select public.community_send(%L,%L)', :'owner_chat', 'must not get through'),
  '42501', 'conversation_unavailable');

select pg_temp.qa_subject(:'a');
select public.community_set_privacy('everyone');
select public.community_report('HYUN_DYO', 'other', 'QA report about official account');
reset role;
select pg_temp.check_ok('Reporting the Owner stores a private report without affecting identity',
  exists (select 1 from public.community_dm_reports
    where reporter_id = :'a'::uuid and reported_user_id = :'o'::uuid and status = 'pending')
  and exists (select 1 from public.profiles where id = :'o'::uuid and username = 'hyun_dyo' and role = 'owner'));
set local role authenticated;
select pg_temp.qa_subject(:'o');
select public.community_send(:'owner_chat'::uuid, 'QA Owner first message') as owner_msg_1 \gset
select pg_temp.check_ok('A sender receives no notification of their own send',
  not exists (select 1 from public.community_notifications()
    where kind = 'new_message' and conversation_id = :'owner_chat'::uuid));

select pg_temp.qa_subject(:'a');
select id as owner_notice_id, event_id as owner_notice_old_event
from public.community_notifications()
where kind = 'new_message' and conversation_id = :'owner_chat'::uuid \gset
select pg_temp.check_ok('New private message is unread and actor projection shows Owner',
  (select count(*) = 1 and pg_catalog.bool_and(read_at is null and role = 'owner' and username = 'hyun_dyo')
   from public.community_notifications() where id = :'owner_notice_id'));
select pg_temp.check_ok('Notice projection contains public identity only, not email, account IDs or message body',
  (select pg_catalog.array_agg(k order by k) = array[
      'avatar_color','conversation_id','created_at','display_name','event_id','id','kind','read_at','role','username'
    ]
   from public.community_notifications() x
   cross join lateral pg_catalog.jsonb_object_keys(pg_catalog.to_jsonb(x)) as k
   where x.id = :'owner_notice_id'));

select pg_temp.qa_subject(:'b');
select pg_temp.check_ok('B cannot see A’s notice even when they know its ID',
  not exists (select 1 from public.community_notifications() where id = :'owner_notice_id'));
select public.community_mark_notification_read(:'owner_notice_id'::bigint, :'owner_notice_old_event'::bigint);
select public.community_mark_all_notifications_read();
select pg_temp.qa_subject(:'a');
select pg_temp.check_ok('Foreign mark-one and mark-all cannot change the recipient’s unread state',
  exists (select 1 from public.community_notifications() where id = :'owner_notice_id' and read_at is null));

select pg_temp.qa_subject(:'o');
select public.community_send(:'owner_chat'::uuid, 'QA Owner second message') as owner_msg_2 \gset
select pg_temp.qa_subject(:'a');
select event_id as owner_notice_new_event from public.community_notifications() where id = :'owner_notice_id' \gset
select pg_temp.check_ok('Two messages aggregate into one same-ID notice with a newer event',
  (select count(*) = 1 and pg_catalog.bool_and(id = :'owner_notice_id' and read_at is null
    and event_id::bigint > :'owner_notice_old_event'::bigint)
   from public.community_notifications() where kind = 'new_message' and conversation_id = :'owner_chat'::uuid));
select public.community_mark_notification_read(:'owner_notice_id'::bigint, :'owner_notice_old_event'::bigint);
select pg_temp.check_ok('Old event cannot mark a newly refreshed aggregate notice as read',
  exists (select 1 from public.community_notifications() where id = :'owner_notice_id' and read_at is null));
select public.community_notification_count() as unread_before_mark_one \gset
select public.community_mark_notification_read(:'owner_notice_id'::bigint, :'owner_notice_new_event'::bigint);
select pg_temp.check_ok('Mark one reduces unread count by exactly one',
  public.community_notification_count() = :'unread_before_mark_one'::int - 1);
select pg_temp.check_ok('Reading a notification does not mark underlying direct-message history read',
  (select unread from public.community_conversations() where conversation_id = :'owner_chat'::uuid));

select pg_temp.qa_subject(:'o');
select public.community_send(:'owner_chat'::uuid, 'QA Owner message after prior read') as owner_msg_3 \gset
select pg_temp.qa_subject(:'a');
select pg_temp.check_ok('A new send reopens the previously read message notice',
  exists (select 1 from public.community_notifications() where id = :'owner_notice_id' and read_at is null));
select public.community_mark_read(:'owner_chat'::uuid, :'owner_msg_3'::bigint);
select pg_temp.check_ok('Reading up to the latest direct message clears summary unread',
  exists (select 1 from public.community_notifications() where id = :'owner_notice_id' and read_at is not null)
  and (select not unread from public.community_conversations() where conversation_id = :'owner_chat'::uuid));
select public.community_mark_all_notifications_read();
select pg_temp.check_ok('Mark-all clears just the viewer’s unread count',
  public.community_notification_count() = 0 and not exists (
    select 1 from public.community_notifications(null, true)));
reset role;
set local role authenticated;
select pg_temp.qa_subject(:'a');
select pg_temp.check_ok('Reattaching the same identity retains persisted read state',
  public.community_notification_count() = 0 and exists (
    select 1 from public.community_notifications() where id = :'owner_notice_id' and read_at is not null));

\echo 'Checking follow grants, direct relationships, duplicate events and public projection'
select pg_temp.check_rejected('Authenticated role cannot write follow edges directly',
  'insert into public.community_follows default values', '42501');
select pg_temp.check_rejected('Authenticated role cannot read underlying follow records',
  'select * from public.community_follows', '42501');
select pg_temp.check_rejected('Authenticated role cannot edit follow privacy for any user directly',
  'insert into public.community_follow_preferences default values', '42501');
select pg_temp.check_rejected('A cannot follow themselves',
  'select public.community_set_follow(''test_user'',true)', '22023', 'invalid_follow');

select pg_temp.check_ok('Everyone accepts the first follow immediately even when chat privacy is Nobody',
  (select followers = 1 and viewer_follows and not viewer_requested and not approval_required
   from public.community_set_follow('TEST_PEER',true)));
select pg_temp.qa_subject(:'b');
select id as immediate_notice, event_id as immediate_event from public.community_notifications()
where kind = 'new_follower' and username = 'test_user' \gset
select pg_temp.check_ok('Immediate follow creates an unread new-follower notice for B',
  exists (select 1 from public.community_notifications()
    where id = :'immediate_notice' and read_at is null and conversation_id is null));

select pg_temp.qa_subject(:'a');
select pg_temp.check_ok('Duplicate immediate follow is idempotent',
  (select followers = 1 and viewer_follows and not viewer_requested
   from public.community_set_follow('test_peer',true)));
select pg_temp.check_ok('A cannot see B’s stored new-follower notification',
  not exists (select 1 from public.community_notifications() where id = :'immediate_notice'));
select pg_temp.qa_subject(:'b');
select pg_temp.check_ok('Duplicate follow did not emit or refresh another notification',
  (select count(*) = 1 and pg_catalog.bool_and(id = :'immediate_notice' and event_id = :'immediate_event')
   from public.community_notifications() where kind = 'new_follower' and username = 'test_user'));

select pg_temp.qa_subject(:'c');
select pg_temp.check_ok('Unrelated C sees public counts but no relationship to B',
  (select followers = 1 and not viewer_follows and not viewer_requested and not follows_you
   from public.community_follow_state('test_peer')));
select pg_temp.check_ok('C cannot undo A’s edge',
  (select followers = 1 and not viewer_follows and not viewer_requested
   from public.community_set_follow('test_peer',false)));
select pg_temp.check_ok('A’s following list has B without email/UID or profile role impersonation',
  (select count(*) = 1 and pg_catalog.bool_and(username = 'test_peer'
    and role = 'learner' and display_name not like '%@%'
    and not (pg_catalog.to_jsonb(p) ?| array['id','user_id','email','owner_uid','follower_id','followed_id']))
   from public.community_follow_list('test_user','following') p));

select pg_temp.qa_subject(:'b');
select pg_temp.check_ok('B receives independent Follows you state for A',
  (select following = 1 and follows_you and not viewer_follows
   from public.community_follow_state('test_user')));
select pg_temp.qa_subject(:'a');
select pg_temp.check_ok('A can remove only their existing follow',
  (select followers = 0 and not viewer_follows from public.community_set_follow('test_peer',false)));

\echo 'Checking pending, duplicate, accept, reject, cancellation and cooldown'
select pg_temp.qa_subject(:'c');
select pg_temp.check_ok('Default follow privacy is Everyone and C can require approval',
  public.community_follow_privacy() = false);
select pg_temp.check_ok('Setting approval returns true', public.community_set_follow_privacy(true) = true);
select pg_temp.check_ok('Follow preference persisted', public.community_follow_privacy() = true);
select pg_temp.qa_subject(:'a');
select pg_temp.check_ok('Obtain one pending request rather than an accepted edge',
  (select followers = 0 and approval_required and not viewer_follows and viewer_requested
   from public.community_set_follow('test_third',true)));
select pg_temp.qa_subject(:'c');
select id as a_request_notice, event_id as a_request_event from public.community_notifications()
where kind = 'follow_request' and username = 'test_user' \gset
select pg_temp.check_ok('Recipient has the pending follow notification',
  exists (select 1 from public.community_notifications()
    where id = :'a_request_notice' and read_at is null));
select pg_temp.qa_subject(:'a');
select pg_temp.check_ok('Retry while pending returns the same pending relationship',
  (select followers = 0 and not viewer_follows and viewer_requested
   from public.community_set_follow('TEST_THIRD',true)));
select pg_temp.check_ok('Requester cannot accept their own outbound request',
  not public.community_respond_follow('test_third',true));
select pg_temp.qa_subject(:'b');
select pg_temp.check_ok('Unrelated B cannot accept someone else’s request',
  not public.community_respond_follow('test_user',true));
select pg_temp.check_ok('Unrelated B cannot see private follow-request notice',
  not exists (select 1 from public.community_notifications() where id = :'a_request_notice'));
select pg_temp.check_ok('Unrelated B sees neither pending edge nor private caller state',
  (select followers = 0 and not viewer_requested
   from public.community_follow_state('test_third')));

select pg_temp.qa_subject(:'d');
select pg_temp.check_ok('Unbound profile with owner role does not bypass approval',
  (select followers = 0 and not viewer_follows and viewer_requested
   from public.community_set_follow('test_third',true)));
select pg_temp.qa_subject(:'c');
select pg_temp.check_ok('Retry did not duplicate or refresh A’s pending notification',
  (select count(*) = 1 and pg_catalog.bool_and(id = :'a_request_notice' and event_id = :'a_request_event')
   from public.community_notifications() where kind = 'follow_request' and username = 'test_user'));
select pg_temp.check_ok('C can accept a request addressed to their account',
  public.community_respond_follow('TEST_USER',true));
select pg_temp.check_ok('Repeat response is idempotent and false',
  not public.community_respond_follow('test_user',true));
select pg_temp.check_ok('C can reject the other request addressed to them',
  public.community_respond_follow('4TEST_FOURTH',false));
select pg_temp.check_ok('Acceptance and rejection remove private pending notices',
  not exists (select 1 from public.community_notifications() where kind = 'follow_request'
    and username in ('test_user','4test_fourth')));

select pg_temp.qa_subject(:'a');
select pg_temp.check_ok('Accepted request becomes a public follower and personal Following',
  (select followers = 1 and viewer_follows and not viewer_requested
   from public.community_follow_state('test_third')));
select pg_temp.check_ok('Acceptance triggers exactly one private notice to the requester',
  (select count(*) = 1 and pg_catalog.bool_and(read_at is null and conversation_id is null)
   from public.community_notifications() where kind = 'follow_accepted' and username = 'test_third'));

select pg_temp.qa_subject(:'d');
select pg_temp.check_ok('Rejection leaves no public or active pending follow',
  (select followers = 1 and not viewer_follows and not viewer_requested
   from public.community_follow_state('test_third')));
select pg_temp.check_rejected('Rejected requester cannot instantly retry',
  'select * from public.community_set_follow(''test_third'',true)', 'PT429', 'follow_request_limited');
reset role;
update public.community_follows set resolved_at = pg_catalog.now() - interval '25 hours'
where follower_id = :'d'::uuid and followed_id = :'c'::uuid and status = 'rejected';
set local role authenticated;
select pg_temp.qa_subject(:'d');
select pg_temp.check_ok('Rejected requester may retry after the cooldown',
  (select viewer_requested and not viewer_follows from public.community_set_follow('test_third',true)));
select pg_temp.check_ok('Requester may cancel their pending request',
  (select not viewer_requested and not viewer_follows from public.community_set_follow('test_third',false)));
select pg_temp.check_rejected('Cancelling a request cannot instantly reset the spam cooldown',
  'select * from public.community_set_follow(''test_third'',true)', 'PT429', 'follow_request_limited');
select pg_temp.qa_subject(:'c');
select pg_temp.check_ok('Cancellation removes the stale actionable notification',
  not exists (select 1 from public.community_notifications() where kind = 'follow_request'
    and username = '4test_fourth'));

reset role;
update public.community_follows set resolved_at = pg_catalog.now() - interval '2 minutes'
where follower_id = :'d'::uuid and followed_id = :'c'::uuid and status = 'cancelled';
set local role authenticated;
select pg_temp.qa_subject(:'d');
select pg_temp.check_ok('Requester may submit again after cancellation cooldown',
  (select viewer_requested and not viewer_follows from public.community_set_follow('test_third',true)));
select pg_temp.qa_subject(:'c');
select pg_temp.check_ok('Retried request has one legitimately emitted notice',
  (select count(*) = 1 from public.community_notifications() where kind = 'follow_request' and username = '4test_fourth'));
select public.community_set_block('4test_fourth', true);
select pg_temp.check_ok('Block removes previously actionable follow request',
  not exists (select 1 from public.community_notifications() where kind = 'follow_request' and username = '4test_fourth'));
select pg_temp.qa_subject(:'d');
select pg_temp.check_rejected('Requester cannot create another request after recipient blocks them',
  'select * from public.community_set_follow(''test_third'',true)', '42501', 'follow_unavailable');

\echo 'Checking bound Owner follows, blocking and anonymous public counts'
select pg_temp.qa_subject(:'o');
select pg_temp.check_ok('Bound Owner always accepts follows regardless of stale approval preference',
  public.community_set_follow_privacy(true) = false);
select pg_temp.qa_subject(:'b');
select pg_temp.check_ok('Normal learner follows the bound Owner immediately',
  (select followers = 1 and viewer_follows and not viewer_requested and not approval_required
   from public.community_set_follow('HYUN_DYO',true)));
select pg_temp.qa_subject(:'o');
select pg_temp.check_ok('Owner follow generates a new-follower notice, not a request',
  exists (select 1 from public.community_notifications() where kind = 'new_follower' and username = 'test_peer')
  and not exists (select 1 from public.community_notifications() where kind = 'follow_request'));
select pg_temp.check_ok('Bound Owner follows an approval-only learner directly',
  (select followers = 2 and viewer_follows and not viewer_requested and not approval_required
   from public.community_set_follow('test_third',true)));
select pg_temp.qa_subject(:'c');
select pg_temp.check_ok('Learner cannot reject an already accepted official follow',
  not public.community_respond_follow('hyun_dyo',false));
select pg_temp.check_ok('Official follower gets trusted Owner projection, not a pending request',
  exists (select 1 from public.community_notifications()
    where kind = 'new_follower' and username = 'hyun_dyo' and role = 'owner')
  and not exists (select 1 from public.community_notifications()
    where kind = 'follow_request' and username = 'hyun_dyo'));

select pg_temp.qa_subject(:'d');
select pg_temp.check_rejected('An existing block bars follow creation in the blocker direction',
  'select * from public.community_set_follow(''test_peer'',true)', '42501', 'follow_unavailable');
select pg_temp.qa_subject(:'b');
select pg_temp.check_rejected('Existing block also bars the blocked learner from following',
  'select * from public.community_set_follow(''4TEST_FOURTH'',true)', '42501', 'follow_unavailable');

select pg_temp.qa_subject(:'a');
select public.community_set_block('test_third', true);
select pg_temp.check_ok('Blocking removes an existing accepted edge',
  (select followers = 1 and not viewer_follows and not viewer_requested and blocked
   from public.community_follow_state('test_third')));
select pg_temp.check_rejected('Block also closes future follow requests through direct RPC',
  'select * from public.community_set_follow(''test_third'',true)', '42501', 'follow_unavailable');
select pg_temp.qa_subject(:'c');
select pg_temp.check_ok('The viewer cannot use relationship status to learn who blocked them',
  (select not blocked and not viewer_follows and not viewer_requested
   from public.community_follow_state('test_user')));
select pg_temp.check_rejected('Blocked pair cannot bypass follow rule from either side',
  'select * from public.community_set_follow(''test_user'',true)', '42501', 'follow_unavailable');

reset role;
set local role anon;
select pg_catalog.set_config('request.jwt.claim.sub', '', true);
select pg_catalog.set_config('request.jwt.claims', '{}', true);
select pg_temp.check_ok('Anonymous viewer sees only public totals, not another viewer’s state',
  (select followers = 1 and not viewer_follows and not viewer_requested and not follows_you
   from public.community_follow_state('HYUN_DYO')));
select pg_temp.check_ok('Public follower list exposes safe identity of actual accepted follower only',
  (select count(*) = 1 and pg_catalog.bool_and(username = 'test_peer' and role = 'learner'
    and display_name not like '%@%' and not (pg_catalog.to_jsonb(p) ?| array['id','user_id','email']))
   from public.community_follow_list('hyun_dyo','followers') p));
select pg_temp.check_rejected('Anonymous role cannot follow',
  'select * from public.community_set_follow(''test_peer'',true)', '42501');
reset role;
rollback;
\echo 'PASS: synthetic multi-user isolation, owner protections, follows, notification privacy and read state. All fixture rows rolled back.'

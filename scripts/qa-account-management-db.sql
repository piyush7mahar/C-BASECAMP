\set ON_ERROR_STOP on
begin;
set local statement_timeout = '10s';
set local lock_timeout = '3s';
-- Do not run on a project's database. All fixtures are rolled back.
do $$
begin
  if current_user <> 'postgres' or exists (select 1 from auth.users)
      or exists (select 1 from basecamp_private.community_owner_binding)
      or pg_catalog.to_regprocedure('public.account_delete_self(uuid,text)') is null then
    raise exception 'Use a new local-only Supabase database with no users or bound owner and apply all migrations.';
  end if;
end $$;
create temporary table account_qa_sentinel (guard boolean) on commit drop;
create function pg_temp.check_ok(p_case text, p_ok boolean) returns void
language plpgsql as $$
begin
  if p_ok is distinct from true then raise exception 'Account QA failed: %', p_case; end if;
end $$;
create function pg_temp.reject(p_sql text, p_state text, p_message text default null) returns void
language plpgsql as $$
begin
  begin
    execute p_sql;
  exception when others then
    if sqlstate = p_state and (p_message is null or sqlerrm = p_message) then return; end if;
    raise exception 'Unexpected failure: % / % (statement %)', sqlstate, sqlerrm, p_sql;
  end;
  raise exception 'Expected rejection: %', p_sql;
end $$;
create function pg_temp.session_claims(p_user uuid, p_session uuid, p_method text, p_minutes integer) returns void
language plpgsql as $$
begin
  perform pg_catalog.set_config('request.jwt.claim.sub',p_user::text,true);
  perform pg_catalog.set_config('request.jwt.claims',
    pg_catalog.jsonb_build_object('sub',p_user,'session_id',p_session,'role','authenticated',
      'iat',extract(epoch from now())::bigint,
      'amr',pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object(
        'method',p_method,'timestamp',floor(extract(epoch from now() - p_minutes * interval '1 minute'))::bigint)))::text,true);
end $$;

\set a '24000000-0000-4000-8000-000000000001'
\set b '24000000-0000-4000-8000-000000000002'
\set c '24000000-0000-4000-8000-000000000003'
\set o '24000000-0000-4000-8000-000000000005'
\set fresh '24000000-0000-4000-9000-000000000001'
\set stale '24000000-0000-4000-9000-000000000002'
\set other '24000000-0000-4000-9000-000000000003'
\set os '24000000-0000-4000-9000-000000000005'
insert into auth.users(id,aud,role,email,raw_app_meta_data,raw_user_meta_data)
values (:'a','authenticated','authenticated','qa-a@example.invalid','{"provider":"email"}','{"display_name":"Alpha"}'),
       (:'b','authenticated','authenticated','qa-b@example.invalid','{"provider":"google"}','{"display_name":"Beta"}'),
       (:'c','authenticated','authenticated','qa-c@example.invalid','{"provider":"email"}','{"display_name":"Gamma"}'),
       (:'o','authenticated','authenticated','qa-o@example.invalid','{"provider":"google"}','{"display_name":"Owner"}');
update public.profiles set role = 'owner' where id = :'o';
select basecamp_private.bind_community_owner(:'o');
insert into auth.sessions(id,user_id,created_at,updated_at) values
  (:'fresh',:'a',now(),now()),(:'stale',:'a',now()-interval '10 minutes',now()),
  (:'other',:'b',now(),now()),(:'os',:'o',now(),now());

set local role authenticated;
select pg_temp.session_claims(:'b',:'other','oauth',0);
select pg_temp.check_ok('B claim',public.community_claim_username('beta_learner')='beta_learner');
select pg_temp.check_ok('fresh OAuth accepted', public.account_deletion_readiness()='ready');
select pg_temp.session_claims(:'a',:'fresh','password',0);
select pg_temp.check_ok('A claim',public.community_claim_username('alpha_learner')='alpha_learner');
select pg_temp.reject('update public.profiles set username=''unsafe_name''','42501');
select pg_temp.check_ok('reserved',public.community_username_availability('Hyun_Dyo')='reserved');
select pg_temp.check_ok('taken',public.community_username_availability('beta_learner')='taken');
select pg_temp.check_ok('available',public.community_username_availability('New_Alpha')='available');
select public.community_set_follow('beta_learner',true);
select public.community_open_conversation('beta_learner') as conversation \gset
select public.community_send(:'conversation','Synthetic QA message');
select pg_temp.check_ok('A rename',
  public.community_rename_username('New_Alpha','alpha_learner',:'a')='new_alpha');
select pg_temp.check_ok('old name resolves to new, no private data',(
  select count(*)=1 and bool_and(username='new_alpha' and display_name='Alpha') from public.community_profile('alpha_learner')));
select pg_temp.reject(format('select public.community_rename_username(%L,%L,%L::uuid)','other_name','new_alpha',:'a'),
  'P0001','username_change_cooldown');
select pg_temp.session_claims(:'c',:'other','password',0);
select pg_temp.reject('select public.community_claim_username(''alpha_learner'')','P0001','username_taken');
select pg_temp.session_claims(:'o',:'os','oauth',0);
select pg_temp.reject(format('select public.account_delete_self(%L::uuid,''DELETE'')',:'o'),'P0001','owner_account_protected');
select pg_temp.reject(format('select public.community_rename_username(%L,%L,%L::uuid)','owner_new','hyun_dyo',:'o'),
  'P0001','owner_account_protected');
select pg_temp.session_claims(:'a',:'fresh','password',0);
select pg_temp.reject(format('select public.account_delete_self(%L::uuid,''DELETE'')',:'b'),'P0001','not_signed_in');
select pg_temp.reject(format('select public.account_delete_self(%L::uuid,''confirm'')',:'a'),'P0001','delete_confirmation_required');
select pg_temp.session_claims(:'a',:'stale','password',0);
select pg_temp.reject(format('select public.account_delete_self(%L::uuid,''DELETE'')',:'a'),'P0001','delete_fresh_login_required');
select pg_temp.session_claims(:'a',:'fresh','recovery',0);
select pg_temp.reject(format('select public.account_delete_self(%L::uuid,''DELETE'')',:'a'),'P0001','delete_fresh_login_required');
select pg_temp.session_claims(:'a',:'other','oauth',0);
select pg_temp.reject(format('select public.account_delete_self(%L::uuid,''DELETE'')',:'a'),'P0001','delete_fresh_login_required');
reset role;
select pg_temp.check_ok('rename preserved follow',exists (select 1 from public.community_follows where follower_id=:'a' and followed_id=:'b'));
select pg_temp.check_ok('rename preserved message',exists (select 1 from public.community_dm_messages where conversation_id=:'conversation'));
set local role anon;
select pg_temp.reject(format('select public.account_delete_self(%L::uuid,''DELETE'')',:'a'),'42501');
select pg_temp.check_ok('public alias accessible as guest',(
  select count(*)=1 and bool_and(username='new_alpha') from public.community_profile('alpha_learner')));
set local role authenticated;
select pg_temp.session_claims(:'a',:'fresh','password',0);
select pg_temp.check_ok('delete',public.account_delete_self(:'a','DELETE')='deleted');
select pg_temp.check_ok('stale JWT cannot prepare a second deletion',public.account_deletion_readiness()='profile_missing');
select pg_temp.check_ok('former profile links no longer resolve',not exists (select 1 from public.community_profile('alpha_learner')));
reset role;
select pg_temp.check_ok('only A user gone',not exists (select 1 from auth.users where id=:'a')
  and (select count(*)=3 from auth.users));
select pg_temp.check_ok('A refresh sessions gone',not exists(select 1 from auth.sessions where user_id=:'a'));
select pg_temp.check_ok('A profile gone',not exists(select 1 from public.profiles where id=:'a'));
select pg_temp.check_ok('A aliases gone',not exists(select 1 from basecamp_private.community_username_history where profile_id=:'a'));
select pg_temp.check_ok('conversation and messages gone for both',not exists(select 1 from public.community_dm_conversations where id=:'conversation')
  and not exists(select 1 from public.community_dm_messages where conversation_id=:'conversation'));
select pg_temp.check_ok('follows gone',not exists(select 1 from public.community_follows where follower_id=:'a' or followed_id=:'a'));
rollback;
\echo 'PASS account-management SQL tests (synthetic rows only; rolled back).'

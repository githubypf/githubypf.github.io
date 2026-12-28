-- Public guestbook. Only the two RPCs are exposed to the browser.
create schema guestbook_private;
revoke all on schema guestbook_private from public, anon, authenticated;
grant usage on schema guestbook_private to anon, authenticated;

create table public.guestbook_entries (
 id uuid primary key default gen_random_uuid(),
 nickname text not null check (char_length(nickname) between 1 and 20),
 message text not null check (char_length(message) between 1 and 500),
 paper smallint not null check (paper between 0 and 3),
 owner_hash bytea not null,
 created_at timestamptz not null default now(),
 edited_at timestamptz
);
alter table public.guestbook_entries enable row level security;
revoke all on table public.guestbook_entries from public, anon, authenticated;
-- Explicitly deny direct access. Server-side RPCs return only public fields.
create policy guestbook_no_direct_access on public.guestbook_entries
 for all to anon, authenticated using (false) with check (false);
create index guestbook_recent on public.guestbook_entries (created_at desc, id desc);
create index guestbook_visitor on public.guestbook_entries (owner_hash,created_at desc);

create function guestbook_private.read_letters(
 visitor uuid, term text, mine boolean, page_no integer
) returns jsonb language sql stable security definer set search_path = '' as $$
 with matches as (
  select id,nickname,message,paper,created_at,edited_at,
   coalesce(owner_hash=sha256(uuid_send(visitor)),false) as owned
  from public.guestbook_entries
  where (not mine or owner_hash=sha256(uuid_send(visitor)))
   and (coalesce(term,'')='' or strpos(lower(nickname||' '||message),lower(left(term,100)))>0)
 ), batch as (
  select * from matches order by created_at desc,id desc
  limit 12 offset greatest(0,least(page_no,100000))*12
 )
 select jsonb_build_object('total',(select count(*) from matches),
  'items',coalesce((select jsonb_agg(to_jsonb(b) order by b.created_at desc,b.id desc) from batch b),'[]'::jsonb));
$$;

create function guestbook_private.write_letter(
 visitor uuid, operation text, entry_id uuid, author_name text, content text, tone integer
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
 fingerprint bytea := sha256(uuid_send(visitor));
 affected uuid;
begin
 if visitor is null or substr(visitor::text,15,1)<>'4' then
  raise exception 'missing_visitor';
 end if;
 if operation='delete' then
  delete from public.guestbook_entries where id=entry_id and owner_hash=fingerprint returning id into affected;
 elsif operation in ('create','edit') then
  author_name:=btrim(author_name,E' \r\n\t');
  content:=btrim(content,E' \r\n\t');
  if coalesce(char_length(author_name),0) not between 1 and 20
    or author_name ~ '[[:cntrl:]]'
    or coalesce(char_length(content),0) not between 1 and 500
    or coalesce(tone,-1) not between 0 and 3 then
   raise exception 'invalid_letter';
  end if;
  if operation='create' then
   -- Serialize the quota check with each insert. No IP addresses are stored.
   perform pg_advisory_xact_lock(82774031);
   if exists(select from public.guestbook_entries where owner_hash=fingerprint and created_at>now()-interval '10 seconds')
    or (select count(*) from public.guestbook_entries where created_at>now()-interval '1 minute')>=40 then
    raise exception 'slow_down';
   end if;
   insert into public.guestbook_entries (nickname,message,paper,owner_hash)
     values(author_name,content,tone,fingerprint) returning id into affected;
  else
   update public.guestbook_entries set nickname=author_name,message=content,paper=tone,edited_at=now()
    where id=entry_id and owner_hash=fingerprint returning id into affected;
  end if;
 else
  raise exception 'invalid_operation';
 end if;
 if affected is null then raise exception 'not_yours'; end if;
 return affected;
end;
$$;

create function public.guestbook_list(visitor uuid, term text, mine boolean, page_no integer)
 returns jsonb language sql stable security invoker set search_path = '' as $$
 select guestbook_private.read_letters(visitor,term,mine,page_no);
$$;
create function public.guestbook_write(visitor uuid, operation text, entry_id uuid, author_name text, content text, tone integer)
 returns uuid language sql volatile security invoker set search_path = '' as $$
 select guestbook_private.write_letter(visitor,operation,entry_id,author_name,content,tone);
$$;

revoke execute on all functions in schema guestbook_private from public;
grant execute on all functions in schema guestbook_private to anon,authenticated;
revoke execute on function public.guestbook_list(uuid,text,boolean,integer), public.guestbook_write(uuid,text,uuid,text,text,integer) from public;
grant execute on function public.guestbook_list(uuid,text,boolean,integer), public.guestbook_write(uuid,text,uuid,text,text,integer) to anon,authenticated;

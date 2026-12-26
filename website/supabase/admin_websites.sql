-- What the /admin page of the Autevo website reads and changes in the shared database of the showrooms.
-- Applied to the project as the migration "admin_websites". The tables come from AutoNex_Desktop (app/supabase/migrations).
--
-- Only the secret key can call these functions. Visitors, showroom websites and the PCs of the showrooms cannot.

-- Turning a website off puts its end date on yesterday, because that is what every copy of the app already understands:
-- the site closes, the PC stops sending, and the app says so. The real end date waits here until the site is turned on again.
alter table public.websites
  add column turned_off_at timestamptz,
  add column ends_on_when_on date;

-- A new code, or a date typed in the Table Editor, also turns a website on again.
create function private.clear_turned_off() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not private.has_ended(new.ends_on) then
    new.turned_off_at := null;
    new.ends_on_when_on := null;
  end if;
  return new;
end $$;
create trigger clear_turned_off before update of ends_on on public.websites
  for each row execute function private.clear_turned_off();

-- Every showroom that has been online, the ones ending first at the top. `ends_on` is the real end date, also while the site is off.
create function public.admin_showrooms()
returns table (id uuid, name text, phone text, synced_at timestamptz, vehicles bigint, address text, ends_on date, status text)
language sql stable security definer set search_path = '' as $$
  select s.id, s.name, s.phone,
         -- The PC sends only what changed, so its last upload can be in any of these.
         greatest(s.synced_at,
                  (select max(t.synced_at) from public.vehicles t where t.showroom_id = s.id),
                  (select max(t.synced_at) from public.vehicle_images t where t.showroom_id = s.id),
                  (select max(t.synced_at) from public.profiles t where t.showroom_id = s.id),
                  (select max(t.synced_at) from public.orders t where t.showroom_id = s.id),
                  (select max(t.synced_at) from public.sales t where t.showroom_id = s.id),
                  (select max(t.synced_at) from public.rentals t where t.showroom_id = s.id),
                  (select max(t.synced_at) from public.rental_extensions t where t.showroom_id = s.id),
                  (select max(t.synced_at) from public.invoices t where t.showroom_id = s.id),
                  (select max(t.synced_at) from public.loans t where t.showroom_id = s.id),
                  (select max(t.synced_at) from public.loan_installments t where t.showroom_id = s.id)),
         (select count(*) from public.vehicles v where v.showroom_id = s.id and v.deleted_at is null and v.status <> 'hidden'),
         w.address,
         case when w.turned_off_at is null then w.ends_on else w.ends_on_when_on end as ends_on,
         case when w.showroom_id is null then 'none'
              when w.turned_off_at is not null then 'off'
              when private.has_ended(w.ends_on) then 'ended'
              when not s.website_visible then 'hidden'
              else 'online' end
    from public.showrooms s left join public.websites w on w.showroom_id = s.id
   order by 7 nulls last, s.name, s.id;
$$;

-- Empty: no end date. A website that is off keeps the date for later and stays off.
create function public.admin_set_website_end(p_showroom_id uuid, p_ends_on date) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if private.has_ended(p_ends_on) then
    raise exception 'END_IN_THE_PAST';
  end if;
  update public.websites
     set ends_on = case when turned_off_at is null then p_ends_on else ends_on end,
         ends_on_when_on = case when turned_off_at is null then null else p_ends_on end
   where showroom_id = p_showroom_id;
  if not found then
    raise exception 'NO_WEBSITE';
  end if;
end $$;

create function public.admin_turn_website(p_showroom_id uuid, p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_site public.websites;
begin
  select * into v_site from public.websites where showroom_id = p_showroom_id for update;
  if not found then
    raise exception 'NO_WEBSITE';
  end if;
  if p_on and v_site.turned_off_at is not null then
    if private.has_ended(v_site.ends_on_when_on) then
      raise exception 'END_IN_THE_PAST';
    end if;
    update public.websites set ends_on = ends_on_when_on where showroom_id = p_showroom_id;
  elsif not p_on and v_site.turned_off_at is null and not private.has_ended(v_site.ends_on) then
    update public.websites
       set turned_off_at = now(), ends_on_when_on = ends_on, ends_on = (now() at time zone 'Africa/Algiers')::date - 1
     where showroom_id = p_showroom_id;
  end if;
end $$;

-- The code is returned once: only its hash is stored.
create function public.admin_create_website_code(p_address text, p_ends_on date default null) returns text
language sql security definer set search_path = '' as $$
  select private.create_website_code(p_address, p_ends_on);
$$;

-- The hash names a code without revealing it. `renews`: the address already has a website.
create function public.admin_website_codes()
returns table (hash text, address text, ends_on date, created_at timestamptz, expires_at timestamptz, used_at timestamptz, used_by text, renews boolean)
language sql stable security definer set search_path = '' as $$
  select c.code_hash, c.address, c.ends_on, c.created_at, c.expires_at, c.used_at, s.name,
         exists (select 1 from public.websites w where w.address = c.address)
    from private.website_codes c left join public.showrooms s on s.id = c.used_by
   order by c.created_at desc limit 100;
$$;

create function public.admin_cancel_website_code(p_hash text) returns void
language sql security definer set search_path = '' as $$
  delete from private.website_codes where code_hash = p_hash and used_at is null;
$$;

revoke execute on function private.clear_turned_off() from public;
revoke execute on function public.admin_showrooms(), public.admin_set_website_end(uuid, date), public.admin_turn_website(uuid, boolean),
  public.admin_create_website_code(text, date), public.admin_website_codes(), public.admin_cancel_website_code(text)
  from public, anon, authenticated;
grant execute on function public.admin_showrooms(), public.admin_set_website_end(uuid, date), public.admin_turn_website(uuid, boolean),
  public.admin_create_website_code(text, date), public.admin_website_codes(), public.admin_cancel_website_code(text)
  to service_role;

-- Stage 3 (#4): one-time "your hold expired" SMS.
alter table public.reservations
  add column if not exists expiry_notified_at timestamptz;

-- Mark everything already past (or already expired) as notified, so the SMS
-- notice only fires for holds that expire from now on — no blast to old data.
update public.reservations
set expiry_notified_at = now()
where expiry_notified_at is null
  and (status = 'expired' or (hold_expires_at is not null and hold_expires_at < now()));

comment on column public.reservations.expiry_notified_at is
  'When the customer was told (by SMS) that this expired hold released its seats. Null = not yet notified.';
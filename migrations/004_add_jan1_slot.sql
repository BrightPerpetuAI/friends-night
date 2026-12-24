-- Add 1.1 周五晚上 for databases that already applied the five-slot replacement.
-- Existing slot rows and RSVP links stay in place. Sort order follows the date.

insert into event_slots (id, event_id, label, detail, starts_at, sort_order)
select
  'slot_jan1_eve',
  'evt_housewarming',
  '1.1 周五晚上',
  '2027年1月1日 · 晚上',
  '2027-01-01T11:00:00Z',
  1
where exists (select 1 from events where id = 'evt_housewarming')
on conflict (id) do update set
  event_id = excluded.event_id,
  label = excluded.label,
  detail = excluded.detail,
  starts_at = excluded.starts_at,
  sort_order = excluded.sort_order;

update event_slots set sort_order = 2 where id = 'slot_jan3_eve' and event_id = 'evt_housewarming';
update event_slots set sort_order = 3 where id = 'slot_jan8_eve' and event_id = 'evt_housewarming';
update event_slots set sort_order = 4 where id = 'slot_jan10_eve' and event_id = 'evt_housewarming';
update event_slots set sort_order = 5 where id = 'slot_jan15_eve' and event_id = 'evt_housewarming';
update event_slots set sort_order = 6 where id = 'slot_jan17_eve' and event_id = 'evt_housewarming';

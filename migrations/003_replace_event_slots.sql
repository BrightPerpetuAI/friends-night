-- Replace the housewarming availability options with the six 2027 evening slots.
-- Old slot rows and their RSVP links are removed via cascade. Guests, drinks,
-- games, and other events stay in place.

delete from event_slots
where event_id = 'evt_housewarming'
   or id in (
     'slot_jan2_pm',
     'slot_jan2_eve',
     'slot_jan3_pm',
     'slot_jan9_eve',
     'slot_jan10_pm'
   );

insert into event_slots (id, event_id, label, detail, starts_at, sort_order) values
  ('slot_jan1_eve', 'evt_housewarming', '1.1 周五晚上', '2027年1月1日 · 晚上', '2027-01-01T11:00:00Z', 1),
  ('slot_jan3_eve', 'evt_housewarming', '1.3 周日晚上', '2027年1月3日 · 晚上', '2027-01-03T11:00:00Z', 2),
  ('slot_jan8_eve', 'evt_housewarming', '1.8 周五晚上', '2027年1月8日 · 晚上', '2027-01-08T11:00:00Z', 3),
  ('slot_jan10_eve', 'evt_housewarming', '1.10 周日晚上', '2027年1月10日 · 晚上', '2027-01-10T11:00:00Z', 4),
  ('slot_jan15_eve', 'evt_housewarming', '1.15 周五晚上', '2027年1月15日 · 晚上', '2027-01-15T11:00:00Z', 5),
  ('slot_jan17_eve', 'evt_housewarming', '1.17 周日晚上', '2027年1月17日 · 晚上', '2027-01-17T11:00:00Z', 6)
on conflict (id) do update set
  event_id = excluded.event_id,
  label = excluded.label,
  detail = excluded.detail,
  starts_at = excluded.starts_at,
  sort_order = excluded.sort_order;

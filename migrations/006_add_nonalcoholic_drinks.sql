-- Add the non-alcoholic drink choices on databases seeded before this change.
-- Safe to run again: each insert is skipped when that drink id already exists.

insert into event_drinks (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'drink_pepsi', 'evt_housewarming', '百事可乐', 'Pepsi', '冰镇气泡', 'pepsi', 9
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_drinks where id = 'drink_pepsi');

insert into event_drinks (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'drink_canada', 'evt_housewarming', 'Canada Dry', 'Ginger Ale', '清爽姜汁汽水', 'ginger', 10
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_drinks where id = 'drink_canada');

insert into event_drinks (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'drink_genki', 'evt_housewarming', '元气森林', 'Genki Forest', '无糖气泡水', 'genki', 11
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_drinks where id = 'drink_genki');

insert into event_drinks (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'drink_c100', 'evt_housewarming', '水溶C', '水溶C100', '维C柠檬果汁', 'c100', 12
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_drinks where id = 'drink_c100');

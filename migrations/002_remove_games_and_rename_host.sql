-- Apply copy and board-game updates on already-seeded databases.
-- Only the retired games, their RSVP links (via cascade), leftover
-- host-name copy, and the dress-hint phrase are changed. Other guests,
-- RSVPs, drinks, and slots stay.

delete from event_games
where id in ('game_mahjong', 'game_avalon')
   or art in ('mahjong', 'avalon', 'werewolf')
   or name_zh like '%麻将%'
   or name_zh like '%狼人杀%'
   or name_zh like '%阿瓦隆%'
   or name_en ilike '%mahjong%'
   or name_en ilike '%avalon%'
   or name_en ilike '%werewolf%';

update event_games
set sort_order = 6
where id = 'game_uno'
  and event_id = 'evt_housewarming';

update events
set
  title = regexp_replace(title, 'Lucien', '明义', 'gi'),
  subtitle = regexp_replace(subtitle, 'Lucien', '明义', 'gi'),
  theme_line = regexp_replace(theme_line, 'Lucien', '明义', 'gi'),
  location_hint = regexp_replace(location_hint, 'Lucien', '明义', 'gi'),
  dress_hint = regexp_replace(dress_hint, 'Lucien', '明义', 'gi'),
  host_note = regexp_replace(host_note, 'Lucien', '明义', 'gi')
where title ~* 'Lucien'
   or subtitle ~* 'Lucien'
   or theme_line ~* 'Lucien'
   or location_hint ~* 'Lucien'
   or dress_hint ~* 'Lucien'
   or host_note ~* 'Lucien';

update events
set dress_hint = replace(dress_hint, '带上你的幸运牌', '带上桌游如果有的话')
where dress_hint like '%带上你的幸运牌%';

-- Replace the housewarming game list with the current 10 party games.
-- Safe to run again. Old game rows for this event are removed, and RSVP
-- links to those retired games cascade away with them.

update event_games
set
  name_zh = '象棋',
  name_en = 'Xiangqi',
  blurb = '楚河汉界',
  art = 'xiangqi',
  sort_order = 3
where id = 'game_xiangqi'
  and event_id = 'evt_housewarming';

delete from event_games
where event_id = 'evt_housewarming'
  and id not in (
    'game_cards',
    'game_checkers',
    'game_xiangqi',
    'game_flight',
    'game_gomoku',
    'game_draw',
    'game_charades',
    'game_boom',
    'game_turtle',
    'game_other'
  );

insert into event_games (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'game_cards', 'evt_housewarming', '扑克', 'Poker', '经典纸牌', 'poker', 1
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_games where id = 'game_cards');

insert into event_games (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'game_checkers', 'evt_housewarming', '跳棋', 'Checkers', '跳来跳去', 'checkers', 2
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_games where id = 'game_checkers');

insert into event_games (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'game_xiangqi', 'evt_housewarming', '象棋', 'Xiangqi', '楚河汉界', 'xiangqi', 3
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_games where id = 'game_xiangqi');

insert into event_games (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'game_flight', 'evt_housewarming', '飞行棋', 'Aeroplane Chess', '掷骰起飞', 'flight', 4
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_games where id = 'game_flight');

insert into event_games (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'game_gomoku', 'evt_housewarming', '五子棋', 'Gomoku', '五子连珠', 'gomoku', 5
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_games where id = 'game_gomoku');

insert into event_games (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'game_draw', 'evt_housewarming', '你画我猜', 'Pictionary', '画出来就懂', 'draw', 6
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_games where id = 'game_draw');

insert into event_games (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'game_charades', 'evt_housewarming', '鸡同鸭讲', 'Charades', '比划猜词', 'charades', 7
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_games where id = 'game_charades');

insert into event_games (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'game_boom', 'evt_housewarming', '爆炸猫', 'Exploding Kittens', '小心爆炸', 'boom', 8
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_games where id = 'game_boom');

insert into event_games (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'game_turtle', 'evt_housewarming', '海龟汤', 'Turtle Soup', '提问推理', 'turtle', 9
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_games where id = 'game_turtle');

insert into event_games (id, event_id, name_zh, name_en, blurb, art, sort_order)
select 'game_other', 'evt_housewarming', '其他', 'Other', '想玩别的可以写下来', 'other', 10
where exists (select 1 from events where id = 'evt_housewarming')
  and not exists (select 1 from event_games where id = 'game_other');

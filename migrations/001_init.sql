create table if not exists app_kv (
  key text primary key,
  value text not null
);

create table if not exists guests (
  id text primary key,
  display_name text not null,
  invite_code text not null unique,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists events (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  theme_line text not null default '',
  location_hint text not null default '',
  dress_hint text not null default '',
  host_note text not null default '',
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists event_slots (
  id text primary key,
  event_id text not null references events(id) on delete cascade,
  label text not null,
  detail text not null default '',
  starts_at timestamptz,
  sort_order integer not null default 0
);

create table if not exists event_drinks (
  id text primary key,
  event_id text not null references events(id) on delete cascade,
  name_zh text not null,
  name_en text not null default '',
  blurb text not null default '',
  art text not null default 'cocktail',
  sort_order integer not null default 0
);

create table if not exists event_games (
  id text primary key,
  event_id text not null references events(id) on delete cascade,
  name_zh text not null,
  name_en text not null default '',
  blurb text not null default '',
  art text not null default 'cards',
  sort_order integer not null default 0
);

create table if not exists rsvps (
  id text primary key,
  event_id text not null references events(id) on delete cascade,
  guest_id text not null references guests(id) on delete cascade,
  status text not null default '',
  note text not null default '',
  custom_drink text not null default '',
  custom_game text not null default '',
  updated_at timestamptz not null default now(),
  unique (event_id, guest_id)
);

create table if not exists rsvp_slots (
  rsvp_id text not null references rsvps(id) on delete cascade,
  slot_id text not null references event_slots(id) on delete cascade,
  primary key (rsvp_id, slot_id)
);

create table if not exists rsvp_drinks (
  rsvp_id text not null references rsvps(id) on delete cascade,
  drink_id text not null references event_drinks(id) on delete cascade,
  primary key (rsvp_id, drink_id)
);

create table if not exists rsvp_games (
  rsvp_id text not null references rsvps(id) on delete cascade,
  game_id text not null references event_games(id) on delete cascade,
  primary key (rsvp_id, game_id)
);

create index if not exists guests_invite_code_idx on guests (invite_code);
create index if not exists event_slots_event_idx on event_slots (event_id, sort_order);
create index if not exists event_drinks_event_idx on event_drinks (event_id, sort_order);
create index if not exists event_games_event_idx on event_games (event_id, sort_order);
create index if not exists rsvps_event_idx on rsvps (event_id);

insert into events (
  id, title, subtitle, theme_line, location_hint, dress_hint, host_note, is_active
) values (
  'evt_housewarming',
  '暖居派对',
  'Housewarming Party',
  '喝酒 & 玩桌游',
  '新家地址会在你回复后悄悄告诉你 · Address after you RSVP',
  '舒服就好 · Come cozy',
  '',
  true
);

insert into event_slots (id, event_id, label, detail, starts_at, sort_order) values
  ('slot_jan1_eve', 'evt_housewarming', '1.1 周五晚上', '2027年1月1日 · 晚上', '2027-01-01T11:00:00Z', 1),
  ('slot_jan3_eve', 'evt_housewarming', '1.3 周日晚上', '2027年1月3日 · 晚上', '2027-01-03T11:00:00Z', 2),
  ('slot_jan8_eve', 'evt_housewarming', '1.8 周五晚上', '2027年1月8日 · 晚上', '2027-01-08T11:00:00Z', 3),
  ('slot_jan10_eve', 'evt_housewarming', '1.10 周日晚上', '2027年1月10日 · 晚上', '2027-01-10T11:00:00Z', 4),
  ('slot_jan15_eve', 'evt_housewarming', '1.15 周五晚上', '2027年1月15日 · 晚上', '2027-01-15T11:00:00Z', 5),
  ('slot_jan17_eve', 'evt_housewarming', '1.17 周日晚上', '2027年1月17日 · 晚上', '2027-01-17T11:00:00Z', 6);

insert into event_drinks (id, event_id, name_zh, name_en, blurb, art, sort_order) values
  ('drink_mojito', 'evt_housewarming', '莫吉托', 'Mojito', '薄荷、青柠、气泡，像打开一扇窗', 'mojito', 1),
  ('drink_gin', 'evt_housewarming', '金汤力', 'Gin Tonic', '清爽杜松子，适合边喝边想下一步棋', 'gin', 2),
  ('drink_sour', 'evt_housewarming', '威士忌酸', 'Whiskey Sour', '酸甜刚好，第一口就会笑', 'sour', 3),
  ('drink_old', 'evt_housewarming', '古典', 'Old Fashioned', '慢慢喝，慢慢聊搬家故事', 'oldfashioned', 4),
  ('drink_negroni', 'evt_housewarming', '尼格罗尼', 'Negroni', '苦甜平衡，适合认真的牌局', 'negroni', 5),
  ('drink_aperol', 'evt_housewarming', '阿佩罗橙光', 'Aperol Spritz', '橙色气泡，拍照也好看', 'aperol', 6),
  ('drink_ume', 'evt_housewarming', '梅酒高球', 'Umeshu Highball', '梅子香，轻松不抢戏', 'ume', 7),
  ('drink_mock', 'evt_housewarming', '无酒精特调', 'Mocktail', '不想喝酒也完全可以，一样可爱', 'mocktail', 8),
  ('drink_pepsi', 'evt_housewarming', '百事可乐', 'Pepsi', '冰镇气泡', 'pepsi', 9),
  ('drink_canada', 'evt_housewarming', 'Canada Dry', 'Ginger Ale', '清爽姜汁汽水', 'ginger', 10),
  ('drink_genki', 'evt_housewarming', '元气森林', 'Genki Forest', '无糖气泡水', 'genki', 11),
  ('drink_c100', 'evt_housewarming', '水溶C', '水溶C100', '维C柠檬果汁', 'c100', 12);

insert into event_games (id, event_id, name_zh, name_en, blurb, art, sort_order) values
  ('game_cards', 'evt_housewarming', '扑克', 'Poker', '经典纸牌', 'poker', 1),
  ('game_checkers', 'evt_housewarming', '跳棋', 'Checkers', '跳来跳去', 'checkers', 2),
  ('game_xiangqi', 'evt_housewarming', '象棋', 'Xiangqi', '楚河汉界', 'xiangqi', 3),
  ('game_flight', 'evt_housewarming', '飞行棋', 'Aeroplane Chess', '掷骰起飞', 'flight', 4),
  ('game_gomoku', 'evt_housewarming', '五子棋', 'Gomoku', '五子连珠', 'gomoku', 5),
  ('game_draw', 'evt_housewarming', '你画我猜', 'Pictionary', '画出来就懂', 'draw', 6),
  ('game_charades', 'evt_housewarming', '鸡同鸭讲', 'Charades', '比划猜词', 'charades', 7),
  ('game_boom', 'evt_housewarming', '爆炸猫', 'Exploding Kittens', '小心爆炸', 'boom', 8),
  ('game_turtle', 'evt_housewarming', '海龟汤', 'Turtle Soup', '提问推理', 'turtle', 9),
  ('game_other', 'evt_housewarming', '其他', 'Other', '想玩别的可以写下来', 'other', 10);

insert into guests (id, display_name, invite_code, is_demo) values
  ('guest_dodo0115', 'DoDo0115', 'DoDo0115', false),
  ('guest_juju0621', 'JuJu0621', 'JuJu0621', false),
  ('guest_yifei', 'YiFei', 'YiFei', false),
  ('guest_dandan', 'DanDan', 'DanDan', false),
  ('guest_syang', 'SYang', 'SYang', false),
  ('guest_kuku', 'KuKu', 'KuKu', false),
  ('guest_ruoyan', 'RuoYan', 'RuoYan', false);

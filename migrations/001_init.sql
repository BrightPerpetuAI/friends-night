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
  '舒服就好，带上你的幸运牌 · Come cozy',
  'Lucien 刚搬进新家，想请你来喝一杯、开一局。鸡尾酒可以点，棋牌可以吵，沙发可以瘫。',
  true
);

insert into event_slots (id, event_id, label, detail, starts_at, sort_order) values
  ('slot_jan2_pm', 'evt_housewarming', '周六午后', '1月2日 · 14:00–17:00 · Sat afternoon', '2027-01-02T06:00:00Z', 1),
  ('slot_jan2_eve', 'evt_housewarming', '周六夜晚', '1月2日 · 19:00–深夜 · Sat night', '2027-01-02T11:00:00Z', 2),
  ('slot_jan3_pm', 'evt_housewarming', '周日午后', '1月3日 · 15:00–18:00 · Sun afternoon', '2027-01-03T07:00:00Z', 3),
  ('slot_jan9_eve', 'evt_housewarming', '周六夜晚', '1月9日 · 19:00–深夜 · Sat night', '2027-01-09T11:00:00Z', 4),
  ('slot_jan10_pm', 'evt_housewarming', '周日午后', '1月10日 · 14:30–17:30 · Sun afternoon', '2027-01-10T06:30:00Z', 5);

insert into event_drinks (id, event_id, name_zh, name_en, blurb, art, sort_order) values
  ('drink_mojito', 'evt_housewarming', '莫吉托', 'Mojito', '薄荷、青柠、气泡，像打开一扇窗', 'mojito', 1),
  ('drink_gin', 'evt_housewarming', '金汤力', 'Gin Tonic', '清爽杜松子，适合边喝边想下一步棋', 'gin', 2),
  ('drink_sour', 'evt_housewarming', '威士忌酸', 'Whiskey Sour', '酸甜刚好，第一口就会笑', 'sour', 3),
  ('drink_old', 'evt_housewarming', '古典', 'Old Fashioned', '慢慢喝，慢慢聊搬家故事', 'oldfashioned', 4),
  ('drink_negroni', 'evt_housewarming', '尼格罗尼', 'Negroni', '苦甜平衡，适合认真的牌局', 'negroni', 5),
  ('drink_aperol', 'evt_housewarming', '阿佩罗橙光', 'Aperol Spritz', '橙色气泡，拍照也好看', 'aperol', 6),
  ('drink_ume', 'evt_housewarming', '梅酒高球', 'Umeshu Highball', '梅子香，轻松不抢戏', 'ume', 7),
  ('drink_mock', 'evt_housewarming', '无酒精特调', 'Mocktail', '不想喝酒也完全可以，一样可爱', 'mocktail', 8);

insert into event_games (id, event_id, name_zh, name_en, blurb, art, sort_order) values
  ('game_poker', 'evt_housewarming', '德州扑克', 'Texas Hold''em', '小筹码、大表情', 'poker', 1),
  ('game_chess', 'evt_housewarming', '国际象棋', 'Chess', '安静对坐，杀招很温柔', 'chess', 2),
  ('game_xiangqi', 'evt_housewarming', '中国象棋', 'Xiangqi', '楚河汉界，老朋友局', 'xiangqi', 3),
  ('game_catan', 'evt_housewarming', '卡坦岛', 'Catan', '换羊毛，也换八卦', 'catan', 4),
  ('game_code', 'evt_housewarming', '行动代号', 'Codenames', '一个词，全场尖叫', 'codenames', 5),
  ('game_avalon', 'evt_housewarming', '阿瓦隆 / 狼人杀', 'Avalon', '谁是好人，先喝一口再猜', 'avalon', 6),
  ('game_uno', 'evt_housewarming', 'UNO / 炸弹猫', 'UNO', '轻松开局，笑声收尾', 'uno', 7),
  ('game_mahjong', 'evt_housewarming', '麻将', 'Mahjong', '哗啦一声，新家就热闹了', 'mahjong', 8);

insert into guests (id, display_name, invite_code, is_demo) values
  ('guest_demo_orange', '演示嘉宾·小橘', 'HOME-Q4KM', true),
  ('guest_demo_chess', '演示嘉宾·棋棋', 'HOME-W8NP', true),
  ('guest_demo_luck', '演示嘉宾·阿乐', 'HOME-T3YR', true);

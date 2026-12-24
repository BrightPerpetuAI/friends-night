delete from guests
where id in ('guest_demo_orange', 'guest_demo_chess', 'guest_demo_luck')
   or invite_code in ('HOME-Q4KM', 'HOME-W8NP', 'HOME-T3YR');

insert into guests (id, display_name, invite_code, is_demo) values
  ('guest_dodo0115', 'DoDo0115', 'DoDo0115', false),
  ('guest_juju0621', 'JuJu0621', 'JuJu0621', false),
  ('guest_yifei', 'YiFei', 'YiFei', false),
  ('guest_dandan', 'DanDan', 'DanDan', false),
  ('guest_syang', 'SYang', 'SYang', false),
  ('guest_kuku', 'KuKu', 'KuKu', false),
  ('guest_ruoyan', 'RuoYan', 'RuoYan', false)
on conflict (id) do update set
  display_name = excluded.display_name,
  invite_code = excluded.invite_code,
  is_demo = false;

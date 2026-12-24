-- Clear the retired welcome note and the extra dress-hint clause
-- on databases that were seeded before this change. Safe to run again.

update events
set host_note = ''
where id = 'evt_housewarming';

update events
set dress_hint = '舒服就好 · Come cozy'
where id = 'evt_housewarming';

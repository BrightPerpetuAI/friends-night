-- Existing databases may still hold guests created by earlier seed files.
delete from guests where id like 'guest_%';

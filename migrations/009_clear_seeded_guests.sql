-- Fresh and existing databases start with no preloaded guests.
delete from guests where id like 'guest_%';

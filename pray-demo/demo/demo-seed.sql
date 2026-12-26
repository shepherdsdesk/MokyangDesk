-- 365 기도동행 시연용 자료 (모두 가상). 실제 서버에는 쓰이지 않습니다.
create or replace function _gd_today() returns date language sql stable as
$$ select (now() + interval '9 hours')::date $$;

update gd_settings set value = '새빛교회' where key = 'church';
update gd_settings set value = '새빛교회 중보기도팀' where key = 'subtitle';
update gd_settings set value = '' where key in ('notify_url','notify_secret','app_url');
insert into gd_settings(key, value) values ('demo', '1') on conflict (key) do update set value = excluded.value;

delete from gd_parishes;
insert into gd_parishes(id, code, name, sort, youth) values
  (1, 'p1', '1교구', 1, false), (2, 'p2', '2교구', 2, false), (3, 'p3', '3교구', 3, false), (4, 'yg', '청년부', 4, false);
select setval(pg_get_serial_sequence('gd_parishes','id'), 10);

insert into gd_staff(id, name, title, role, parish_ids, phone, code_hash) values
  ('d0000000-0000-4000-8000-000000000001', '정목자', '목사', 'pastor', '{1}', '010-0000-0001', extensions.crypt('11111111', extensions.gen_salt('bf', 4))),
  ('d0000000-0000-4000-8000-000000000002', '한사랑', '전도사', 'pastor', '{2,4}', '010-0000-0002', extensions.crypt('22222222', extensions.gen_salt('bf', 4))),
  ('d0000000-0000-4000-8000-000000000003', '이중보', '권사', 'team', '{}', '010-0000-0003', extensions.crypt('33333333', extensions.gen_salt('bf', 4))),
  ('d0000000-0000-4000-8000-000000000009', '서관리', '목사', 'super', '{1,2,3,4}', '010-0000-0009', extensions.crypt('99999999', extensions.gen_salt('bf', 4)))
on conflict (id) do nothing;

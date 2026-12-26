-- 시연 전용: pgcrypto 대신 쓰는 간단한 함수들 (내려받을 파일을 줄이기 위해). 실제 서버는 진짜 pgcrypto(bcrypt)를 씁니다.
create schema if not exists extensions;
create or replace function extensions.digest(data text, type text) returns bytea language sql immutable as
$$ select sha256(convert_to(coalesce(data, ''), 'UTF8')) $$;
create or replace function extensions.gen_random_bytes(n int) returns bytea language sql volatile as
$$ select decode(string_agg(lpad(to_hex(floor(random() * 256)::int), 2, '0'), ''), 'hex') from generate_series(1, n) $$;
create or replace function extensions.gen_salt(t text, n int default 0) returns text language sql volatile as
$$ select 'demo' || substr(md5(random()::text), 1, 12) $$;
create or replace function extensions.crypt(pw text, salt text) returns text language sql immutable as
$$ select split_part(salt, '#', 1) || '#' || md5(split_part(salt, '#', 1) || coalesce(pw, '')) $$;

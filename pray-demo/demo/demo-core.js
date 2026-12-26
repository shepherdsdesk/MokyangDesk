/* 365 기도동행 시연 — 브라우저 안의 실제 데이터베이스(PGlite)
   실제 서버(Supabase)와 같은 SQL 파일(supabase/*.sql)을 그대로 실행하므로, 권한·상태·카드가 실제와 똑같이 동작합니다.
   자료는 모두 가상이며 이 기기 안에만 저장됩니다. 실제 서버로는 아무것도 보내지 않습니다. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GidongDemoCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var VERSION = 'demo-3';
  var SQL_FILES = ['1_schema.sql', '2_seed.sql', '3_options.sql', '4_admin.sql', '5_tv.sql'];
  var PERSONAS = {
    pastor: { token: 'demo-token-pastor', id: 'd0000000-0000-4000-8000-000000000001' },
    pastor2: { token: 'demo-token-pastor2', id: 'd0000000-0000-4000-8000-000000000002' },
    team: { token: 'demo-token-team', id: 'd0000000-0000-4000-8000-000000000003' },
    admin: { token: 'demo-token-admin', id: 'd0000000-0000-4000-8000-000000000009' }
  };

  function sample(today) {
    function d(n) { var t = new Date(today); t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10); }
    var base = { phone: '010-0000-0000', is_minor: false, via_link: true, consent: true, consent_sensitive: true, website: '', contact_time: '', urgent: false, important_date: '', relation: '', for_whom: 'self' };
    function P(o) { var x = {}; Object.keys(base).forEach(function (k) { x[k] = base[k]; }); Object.keys(o).forEach(function (k) { x[k] = o[k]; }); return x; }
    return [
      { mine: true, ago: 2, p: P({ name: '김은혜', phone: '010-0000-1001', parish: 'p1', for_whom: 'other', relation: '어머니', categories: ['건강·치유'], content: '어머니께서 이번 주 금요일에 무릎 인공관절 수술을 받으십니다. 수술이 잘 끝나고, 연세가 많으신데 회복도 순조롭도록 기도 부탁드립니다.', important_date: d(3), care: ['call'], scope: 'team', contact_time: '저녁' }) },
      { ago: 5, p: P({ name: '박소망', phone: '010-0000-1002', parish: 'p1', for_whom: 'other', relation: '아들', categories: ['학업·시험'], content: '고3 아들이 재수를 결심했습니다. 마음이 꺾이지 않고 한 해를 성실하게 보내도록 기도해 주세요.', care: ['pray'], scope: 'anon' }) },
      { ago: 1, p: P({ name: '최평안', phone: '010-0000-1003', parish: 'p1', categories: ['취업·일터'], content: '회사가 구조조정 중이라 다음 달 거취가 결정됩니다. 어떤 결정이든 하나님을 신뢰하는 마음을 잃지 않게 기도 부탁드립니다.', care: ['meet'], scope: 'staff' }) },
      { ago: 0, p: P({ name: '이기쁨', phone: '010-0000-1004', parish: 'p1', for_whom: 'other', relation: '남편', categories: ['건강·치유'], content: '남편이 오늘 새벽 갑자기 쓰러져 응급실에 와 있습니다. 검사 결과가 잘 나오도록 급히 기도 부탁드립니다.', care: ['visit'], scope: 'team', urgent: true }) },
      { ago: 21, p: P({ name: '정온유', phone: '010-0000-1005', parish: 'p1', categories: ['감사·응답'], content: '지난달 기도 부탁드렸던 딸의 취업이 결정되었습니다. 함께 기도해 주셔서 감사합니다.', care: ['pray'], scope: 'team' }) },
      { ago: 3, p: P({ name: '오믿음', phone: '010-0000-1006', parish: 'p2', categories: ['가정·자녀'], content: '사춘기 딸과 대화가 끊겼습니다. 서로 마음을 열고 다시 웃으며 이야기할 수 있게 기도해 주세요.', care: ['meet'], scope: 'staff' }) },
      { ago: 4, p: P({ name: '장새벽', phone: '010-0000-1007', parish: 'yg', categories: ['결혼·배우자'], content: '믿음 안에서 함께 걸어갈 배우자를 만나도록 기도 부탁드립니다.', care: ['pray'], scope: 'team' }) },
      { ago: 6, p: P({ name: '한나라', phone: '010-0000-1008', parish: 'p3', categories: ['교회·나라·선교'], content: '단기선교를 다녀온 캄보디아 마을 아이들이 계속 말씀 안에서 자라도록 기도해 주세요.', care: ['pray'], scope: 'team' }) }
    ];
  }

  function create(opts) {
    var db = null, procs = null, ready = null;

    function q(sql, params) { return db.query(sql, params || []); }

    function loadProcs() {
      return q("select p.proname as name, p.proargnames as args, array(select format_type(t, null) from unnest(p.proargtypes) t) as types " +
        "from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'gd\\_%'")
        .then(function (r) { procs = {}; r.rows.forEach(function (x) { procs[x.name] = x; }); });
    }

    function call(fn, args) {
      var p = procs[fn];
      if (!p) return Promise.reject(new Error('시연에서 쓸 수 없는 기능입니다: ' + fn));
      args = args || {};
      var parts = [], vals = [];
      (p.args || []).forEach(function (name, i) {
        if (!(name in args) || args[name] === undefined) return;
        var t = p.types[i], v = args[name], n = vals.length + 1;
        if (v === null) { parts.push(name + ' => null::' + t); return; }
        if (/\[\]$/.test(t)) { vals.push(JSON.stringify(v)); parts.push(name + ' => (select coalesce(array_agg(x), \'{}\') from jsonb_array_elements_text($' + n + '::jsonb) x)::' + t); return; }
        vals.push(t === 'jsonb' || t === 'json' ? JSON.stringify(v) : String(v));
        parts.push(name + ' => $' + n + '::' + t);
      });
      return q('select public.' + fn + '(' + parts.join(', ') + ') as r', vals).then(function (r) { return r.rows[0] ? r.rows[0].r : null; });
    }

    function ensureSessions() {
      var sql = Object.keys(PERSONAS).map(function (k) {
        var p = PERSONAS[k];
        return "insert into gd_sessions(token_hash, staff_id, expires_at) values (_gd_hash('" + p.token + "'), '" + p.id + "', now() + interval '3650 days') " +
          "on conflict (token_hash) do update set expires_at = excluded.expires_at";
      }).join(';\n');
      return db.exec(sql);
    }

    function seedPrayers() {
      var today = new Date(Date.now() + 9 * 3600e3);
      var list = sample(today), receipts = [], ids = [];
      return list.reduce(function (pr, item) {
        return pr.then(function () {
          return call('gd_submit', { p: item.p }).then(function (res) {
            if (item.mine && res && res.receipt) receipts.push(res.receipt);
            return q('select max(id) as id from gd_prayers').then(function (r) { ids.push(r.rows[0].id); });
          });
        });
      }, Promise.resolve()).then(function () {
        var T = PERSONAS.pastor.token, A = PERSONAS.admin.token, M = PERSONAS.team.token;
        var steps = [
          ['gd_pray', { p_token: T, p_id: ids[0] }], ['gd_pray', { p_token: M, p_id: ids[0] }],
          ['gd_memo', { p_token: T, p_id: ids[0], p_note: '어머니 수술 전날 저녁에 전화드리기로 함. 수술 후 병원 심방 예정.' }],
          ['gd_set_status', { p_token: T, p_id: ids[0], p_status: 'contacted', p_note: '통화함. 수술은 금요일 오전 9시.' }],
          ['gd_pray', { p_token: T, p_id: ids[1] }], ['gd_pray', { p_token: M, p_id: ids[1] }],
          ['gd_pray', { p_token: M, p_id: ids[3] }],
          ['gd_set_status', { p_token: T, p_id: ids[4], p_status: 'closed', p_note: '응답 감사 나눔. 주일 광고 감사 제목으로.' }],
          ['gd_pray', { p_token: M, p_id: ids[6] }], ['gd_pray', { p_token: M, p_id: ids[7] }]
        ];
        return steps.reduce(function (pr, s) { return pr.then(function () { return call(s[0], s[1]).catch(function () { }); }); }, Promise.resolve());
      }).then(function () {
        var sql = list.map(function (item, i) {
          var id = ids[i], ago = item.ago;
          return "update gd_prayers set created_at = now() - interval '" + ago + " days' - interval '" + (i * 37 % 300) + " minutes' where id = " + id + ";" +
            "update gd_events set created_at = created_at - interval '" + ago + " days' where prayer_id = " + id + " and kind = 'submit';";
        }).join('\n') + "\nupdate gd_prayers set answered = true where id = " + ids[4] + ";";
        return db.exec(sql);
      }).then(function () { return receipts; });
    }

    function install() {
      return Promise.all(SQL_FILES.map(function (f) { return opts.fetchText('supabase/' + f); }).concat([opts.fetchText('demo/demo-seed.sql'), opts.fetchText('demo/pgcrypto-stub.sql')]))
        .then(function (texts) {
          var stub = texts.pop();
          var chain = db.exec("do $$ begin create role anon; exception when others then null; end $$;" +
            "do $$ begin create role authenticated; exception when others then null; end $$;").then(function () { return db.exec(stub); });
          texts.forEach(function (t) {
            t = t.replace(/create extension if not exists pgcrypto with schema extensions;/i, '-- (시연: pgcrypto 대신 pgcrypto-stub.sql)');
            chain = chain.then(function () { return db.exec(t); });
          });
          return chain;
        })
        .then(loadProcs).then(ensureSessions).then(seedPrayers)
        .then(function (receipts) {
          return q("insert into gd_settings(key, value) values ('demo_version', $1) on conflict (key) do update set value = excluded.value", [VERSION])
            .then(function () { return { fresh: true, receipts: receipts }; });
        });
    }

    function open() {
      if (ready) return ready;
      ready = Promise.resolve(opts.makeDb()).then(function (d) {
        db = d;
        return q("select value from gd_settings where key = 'demo_version'").then(function (r) { return r.rows[0] && r.rows[0].value; }, function () { return null; });
      }).then(function (v) {
        if (v === VERSION) return loadProcs().then(ensureSessions).then(function () { return { fresh: false }; });
        return install();
      });
      return ready;
    }

    function rpc(fn, args) {
      return open().then(function () { return call(fn, args); }).then(
        function (d) { return { status: 200, body: d }; },
        function (e) { return { status: 400, body: { message: String((e && e.message) || e).replace(/^error:\s*/i, '') } }; });
    }

    return { open: open, rpc: rpc, query: function (s, p) { return open().then(function () { return q(s, p); }); } };
  }

  return { create: create, PERSONAS: PERSONAS, VERSION: VERSION };
});

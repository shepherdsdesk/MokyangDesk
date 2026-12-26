/* 365 기도동행 시연 모드 — 실제 서버 대신 이 기기 안의 데이터베이스가 답합니다.
   - 실제 서버와 같은 SQL(supabase/*.sql)을 브라우저 안의 PostgreSQL(PGlite)에서 그대로 실행합니다.
   - 자료는 모두 가상(새빛교회)이며 이 기기에만 저장됩니다. 실제 교회 서버로는 아무것도 보내지 않습니다.
   - 실제 앱과 같은 주소에 있어도 로그인·기록이 섞이지 않게, 저장 이름 앞에 'demo.'를 붙입니다. */
(function (root) {
  'use strict';
  var BASE = 'https://demo.gidong.invalid';
  var DIR = location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '');
  root.GIDONG_DEMO = true;
  root.GD_CONFIG = { SUPABASE_URL: BASE, SUPABASE_ANON_KEY: 'sb_publishable_demo' };

  // ── 저장 이름 분리 (gd_ → demo.gd_)
  var S = root.Storage && root.Storage.prototype;
  if (S && !S.__gdDemo) {
    var g = S.getItem, s = S.setItem, r = S.removeItem;
    var map = function (k) { return typeof k === 'string' && k.indexOf('gd_') === 0 ? 'demo.' + k : k; };
    S.getItem = function (k) { return g.call(this, map(k)); };
    S.setItem = function (k, v) { return s.call(this, map(k), v); };
    S.removeItem = function (k) { return r.call(this, map(k)); };
    S.__gdDemo = true;
  }
  // ── 시연 화면은 홈 화면 앱(서비스 워커)으로 설치하지 않습니다
  try { if (root.ServiceWorkerContainer) root.ServiceWorkerContainer.prototype.register = function () { return Promise.reject(new Error('demo')); }; } catch (e) { }

  // ── 시연에서는 「홈 화면에 추가」 단추를 숨깁니다 (common.js가 window.GD를 만들 때 바꿔 끼움)
  try {
    var _gd;
    Object.defineProperty(root, 'GD', { configurable: true, get: function () { return _gd; }, set: function (v) {
      if (v && v.Install) v.Install.init = function (btn) { if (btn) btn.hidden = true; };
      if (v) v.registerSW = function () { };
      _gd = v;
    } });
  } catch (e) { }

  // ── 인물 바꾸기: ?as=pastor | pastor2 | team | admin
  var PERSONAS = { pastor: 'demo-token-pastor', pastor2: 'demo-token-pastor2', team: 'demo-token-team', admin: 'demo-token-admin' };
  var as = new URLSearchParams(location.search).get('as');
  try { if (as && PERSONAS[as]) localStorage.setItem('gd_staff_token', JSON.stringify(PERSONAS[as])); } catch (e) { }

  // ── 준비 중 안내
  var shade = null, shown = false;
  function showLoading() {
    if (shown || !document.body) return; shown = true;
    shade = document.createElement('div');
    shade.setAttribute('role', 'status');
    shade.style.cssText = 'position:fixed;inset:0;z-index:999;display:grid;place-items:center;background:rgba(255,255,255,.96);font:600 16px/1.6 system-ui,sans-serif;color:#1f4d3a;text-align:center;padding:24px';
    shade.innerHTML = '<div><div style="font-size:28px;margin-bottom:8px">🙏</div>시연 화면을 준비하고 있습니다<br><span style="font-weight:400;font-size:14px;color:#5b6660">처음 한 번은 10초쯤 걸릴 수 있습니다</span></div>';
    document.body.appendChild(shade);
  }
  function hideLoading() { if (shade) { shade.remove(); shade = null; } }

  // ── 데이터베이스
  var core = null, DBNAME = 'gidong-demo';
  function getCore() {
    if (core) return core;
    core = root.GidongDemoCore.create({
      makeDb: function () {
        return import(DIR + 'demo/vendor/pglite/index.js').then(function (m) { return new m.PGlite('idb://' + DBNAME); });
      },
      fetchText: function (p) { return fetch(DIR + p, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(p); return r.text(); }); }
    });
    var t = setTimeout(showLoading, 300);
    core.open().then(function (info) {
      clearTimeout(t); hideLoading();
      if (info && info.fresh && info.receipts) { try { localStorage.setItem('gd_receipts', JSON.stringify(info.receipts)); } catch (e) { } }
      root.dispatchEvent(new CustomEvent('gidong-demo-ready', { detail: info }));
    }, function (e) {
      clearTimeout(t); showLoading();
      if (shade) shade.innerHTML = '<div>시연 화면을 열지 못했습니다.<br><span style="font-weight:400;font-size:14px">' + String(e && e.message || e) + '</span><br><button type="button" style="margin-top:12px;padding:10px 16px" onclick="GidongDemo.reset()">처음부터 다시</button></div>';
    });
    return core;
  }

  // ── 서버 요청 가로채기
  var realFetch = root.fetch.bind(root);
  root.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (url.indexOf(BASE + '/rest/v1/rpc/') !== 0) return realFetch(input, init);
    var fn = url.slice((BASE + '/rest/v1/rpc/').length).split('?')[0];
    var args = {};
    try { args = init && init.body ? JSON.parse(init.body) : {}; } catch (e) { }
    return getCore().rpc(fn, args).then(function (res) {
      return new Response(JSON.stringify(res.body), { status: res.status, headers: { 'Content-Type': 'application/json' } });
    });
  };

  root.GidongDemo = {
    personas: PERSONAS,
    ready: function () { return getCore().open(); },
    reset: function () {
      try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('demo.gd_') === 0) localStorage.removeItem(k.slice(5)); }); } catch (e) { }
      var done = function () { location.href = DIR + 'demo.html'; };
      try {
        var a = indexedDB.deleteDatabase('/pglite/' + DBNAME), b = indexedDB.deleteDatabase(DBNAME), n = 0;
        var fin = function () { if (++n === 2) done(); };
        a.onsuccess = a.onerror = a.onblocked = fin; b.onsuccess = b.onerror = b.onblocked = fin;
        setTimeout(done, 1500);
      } catch (e) { done(); }
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', getCore); else getCore();
})(window);

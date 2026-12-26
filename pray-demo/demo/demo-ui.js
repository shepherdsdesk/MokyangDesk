/* 365 기도동행 시연 모드 — 위쪽 시연 띠(인물 바꾸기)와 화면별 안내.
   실제 앱 화면은 그대로 쓰고, 이 파일은 시연을 돕는 띠와 안내만 얹습니다. */
(function (root) {
  'use strict';
  var doc = root.document;
  var page = /demo-pastor\.html/.test(location.pathname) ? 'pastor' : /demo-admin\.html/.test(location.pathname) ? 'admin' : 'member';
  var as = new URLSearchParams(location.search).get('as') || (page === 'admin' ? 'admin' : page === 'pastor' ? 'pastor' : 'member');
  var who = page === 'member' ? 'member' : as;

  var PEOPLE = [
    ['member', '성도', 'demo.html', '성도 화면 · 기도제목을 올리는 성도'],
    ['pastor', '목회자', 'demo-pastor.html?as=pastor', '교구 목회자 · 정목자 목사 · 1교구'],
    ['team', '중보팀', 'demo-pastor.html?as=team', '중보기도팀 · 이중보 권사 · 이름은 가려서 봄'],
    ['admin', '관리자', 'demo-admin.html?as=admin', '관리자 · 서관리 목사 · 전체 관리']
  ];
  var GUIDE = {
    member: ['성도 화면', '교구와 기도 분야를 고르고 기도제목을 적어 보내 보세요. 바로 말씀과 기도문이 담긴 카드를 받습니다. 위쪽 [내 기도제목]에서는 김은혜 님이 올린 기도제목에 목회자가 연락한 기록이 보입니다.'],
    pastor: ['교구 목회자 · 정목자 목사', '1교구에 들어온 기도제목만 보입니다. [오늘 연락]에는 오늘 꼭 연락해야 할 긴급 기도제목이 모입니다. 하나를 열어 [기도], 연락 기록, 메모를 남겨 보세요. 성도 화면에서 1교구로 보낸 기도제목도 [새로 온]에 바로 들어옵니다.'],
    pastor2: ['교구 목회자 · 한사랑 전도사', '2교구와 청년부를 맡은 목회자입니다. 같은 교회라도 맡은 교구의 기도제목만 보입니다.'],
    team: ['중보기도팀 · 이중보 권사', '성도가 공유를 허락한 기도제목만, 이름과 연락처를 가린 채 보입니다. [진행 중]을 열어 기도한 뒤 [기도]를 누르면, 성도의 「내 기도제목」에 함께 기도한 사람 수가 전해집니다.'],
    admin: ['관리자 · 서관리 목사', '모든 교구의 기도제목과 통계를 봅니다. 사역자 등록과 코드 발급, 교구·기도 분야·말씀·처리 방식 설정, 교구별 QR 만들기를 해 볼 수 있습니다.']
  };

  var css = '#gdDemoBar{position:sticky;top:0;z-index:50;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:8px max(14px,env(safe-area-inset-left));background:#111113;color:#fff;font:500 13.5px/1.4 system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}' +
    '#gdDemoBar .tag{background:#fff;color:#111113;border-radius:99px;padding:2px 10px;font-weight:800;font-size:12.5px}' +
    '#gdDemoBar .note{opacity:.7}' +
    '#gdDemoBar .acts{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}' +
    '#gdDemoBar a,#gdDemoBar button{display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;min-height:34px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;font:700 13px/1 inherit;text-decoration:none;cursor:pointer}' +
    '#gdDemoBar a[aria-current="true"]{background:#fff;color:#111113;border-color:#fff}' +
    '#gdDemoGuide{position:fixed;z-index:60;right:14px;bottom:14px;width:min(360px,calc(100vw - 28px));background:#fff;color:#1d2422;border:1px solid #e3e6e4;border-radius:16px;box-shadow:0 20px 50px -20px rgba(0,0,0,.35);padding:14px 16px;font:400 14px/1.6 system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}' +
    '#gdDemoGuide b{display:block;font-size:15px;margin-bottom:4px}#gdDemoGuide p{margin:0;color:#3f4844}' +
    '#gdDemoGuide .x{position:absolute;top:6px;right:8px;border:0;background:none;font-size:20px;color:#8a938f;cursor:pointer;min-height:auto;padding:4px}' +
    '#installBtn{display:none!important}' +
    '@media (max-width:640px){#gdDemoBar .note{display:none}#gdDemoBar .acts{margin-left:0;width:100%;display:grid;grid-template-columns:repeat(5,1fr)}#gdDemoBar a,#gdDemoBar button{justify-content:center;padding:0 4px;font-size:12px}#gdDemoGuide{left:8px;right:8px;bottom:8px;width:auto}}';

  function build() {
    var st = doc.createElement('style'); st.textContent = css; doc.head.appendChild(st);
    var bar = doc.createElement('div'); bar.id = 'gdDemoBar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', '시연 안내');
    var html = '<span class="tag">시연</span><span class="note">가상 자료(새빛교회) · 이 기기에만 저장</span><span class="acts">';
    PEOPLE.forEach(function (p) {
      html += '<a href="' + p[2] + '" title="' + p[3] + '"' + (p[0] === who ? ' aria-current="true"' : '') + '>' + p[1] + '</a>';
    });
    html += '<button type="button" id="gdDemoReset" title="시연 자료를 처음 상태로 되돌립니다">처음으로</button></span>';
    bar.innerHTML = html;
    doc.body.insertBefore(bar, doc.body.firstChild);
    doc.getElementById('gdDemoReset').onclick = function () { root.GidongDemo.reset(); };

    var key = 'gd_demo_guide_' + who;
    var closed = false; try { closed = localStorage.getItem(key) === '1'; } catch (e) { }
    if (!closed && GUIDE[who]) {
      var g = doc.createElement('div'); g.id = 'gdDemoGuide'; g.setAttribute('role', 'note');
      g.innerHTML = '<button type="button" class="x" aria-label="안내 닫기">×</button><b>' + GUIDE[who][0] + '</b><p>' + GUIDE[who][1] + '</p>';
      doc.body.appendChild(g);
      g.querySelector('.x').onclick = function () { g.remove(); try { localStorage.setItem(key, '1'); } catch (e) { } };
    }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', build); else build();
})(window);

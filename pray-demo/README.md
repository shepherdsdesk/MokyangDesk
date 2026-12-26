# 365 기도동행 시연 화면

https://mokyangdesk.com/pray-demo/demo.html

실제 365 기도동행 화면(app.css, common.js, member.js, staff.js, qr.js, icons)과 데이터베이스 SQL(supabase/)을
그대로 복사해 두고, 서버 대신 브라우저 안의 PostgreSQL(PGlite, demo/vendor/pglite)이 같은 SQL을 실행합니다.
자료는 모두 가상(새빛교회)이며 보는 사람의 기기에만 저장됩니다. 실제 교회 서버로는 아무것도 보내지 않습니다.

- demo.html: 성도 화면 / demo-pastor.html?as=pastor·team: 교구 목회자·중보기도팀 / demo-admin.html?as=admin: 관리자
- demo/demo-core.js: 데이터베이스 준비와 시연 자료 넣기
- demo/demo-server.js: 서버 요청을 가로채 브라우저 안 데이터베이스로 보냄
- demo/demo-ui.js: 위쪽 시연 띠(인물 바꾸기)와 안내

실제 기도동행을 고친 뒤에는 위 파일들을 다시 복사하고 demo/demo-core.js의 VERSION 숫자를 올려 주세요.
(시연을 보던 기기의 자료가 새로 만들어집니다.)

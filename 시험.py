


import sys, pathlib, base64, re, time, json, subprocess, xml.dom.minidom, html as _html
from urllib.parse import unquote
PART = int(sys.argv[1]) if len(sys.argv) > 1 else 0
assert PART in (0, 1, 2, 3, 4), '토막 번호는 1~4'
want = lambda n: PART in (0, n)
T0 = time.time(); COUNT = [0]
html_un = _html.unescape
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).parent
D0 = __import__('re').search(r'"기준": *"(\d{4}-\d\d-\d\d)"', (pathlib.Path(__file__).parent / 'data.js').read_text(encoding='utf-8')).group(1)
PIN = '?today=' + D0 + '&dev=1'
url = (here / 'index.html').as_uri() + PIN
out = here / '찍은것'; out.mkdir(exist_ok=True)
errs, fails = [], []
def ok(cond, what):
    COUNT[0] += 1
    if not cond: fails.append(what)
    print(('  ✅ ' if cond else '  ❌ ') + what)
def watch(pg):
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' and 'ERR_FILE_NOT_FOUND' not in m.text else None)
OVER = '''()=>{const a=[];if(document.documentElement.scrollWidth>innerWidth)a.push('쪽 전체');
  for(const id of ['list','detail','nav']){const e=document.getElementById(id);if(e&&e.offsetParent&&e.scrollWidth>e.clientWidth+1)a.push(id)}return a}'''
B = lambda a: f'[data-b="{a}"]'
KEYS = ['my', 'boardpic', 'pub', 'closed', 'sched', 'route', 'park', 'near', 'map', 'live', 'poster', 'calc', 'boost', 'login', 'board', 'quiz', 'quick', 'ad', 'sat', 'mine', 'kakao', 'seo', 'bank', 'deal', 'hand', 'month', 'over', 'easy', 'play', 'est', 'engine', 'show', 'help', 'desk', 'desknet', 'host', 'hpic', 'shop', 'adreq', 'cmp', 'pic', 'tick', 'hero', 'setup', 'club', 'opin', 'spon', 'online']
if (here / 'b_hero.js').exists(): KEYS.append('hero')

def go_tab(pg, t):
    out = pg.locator('.dk-out2:visible')
    if out.count(): out.first.click()
    if not pg.locator(f'#nav [data-tab={t}]').count(): pg.click('#nav [data-tab=more]')
    pg.click(f'[data-tab={t}]')

DESK = "(on)=>{OH.MODULES.find(m=>m.key==='desk').on=on;OH.render()}"

def owner_flow(pg, shot):
    go_tab(pg, 'owner'); shot('5_사장님_들어가기')
    pg.select_option('#lg_pub', 'x1'); pg.click(B('login.in'))
    pg.click(B('login.sub') + '[data-id=tour]'); pg.click(B('login.new'))
    pg.fill('[data-f="날짜"]', D0); pg.fill('[data-f="시작"]', '19:00'); pg.fill('[data-f="레지마감"]', '21:30')
    pg.fill('[data-f="이름"]', '수요 딥스택 토너먼트'); pg.fill('[data-f="바이인원"]', '50000'); pg.fill('[data-f="덧말"]', '매장이용권 5장'); pg.fill('[data-f="기준엔트리"]', '30')
    pg.fill('[data-f="프라이즈"]', '300만 GTD'); pg.fill('[data-f="시작칩"]', '30000')
    pg.fill('[data-row="0"][data-f="부터"]', '1'); pg.fill('[data-row="0"][data-f="까지"]', '6'); pg.fill('[data-row="0"][data-f="분"]', '20'); pg.click(B('login.rowadd')); pg.fill('[data-row="1"][data-f="분"]', '15')
    pg.fill('[data-f="휴식n"]', '4'); pg.fill('[data-f="휴식분"]', '10'); pg.fill('[data-f="기타"]', '리바인 2회 · 얼리버드 칩 +5,000')
    shot('6_사장님_대회입력'); pg.click(B('login.save')); shot('6_사장님_저장뒤')
    pg.click(B('login.sub') + '[data-id=poster]'); pg.wait_for_timeout(500); shot('7_포스터')
    pg.click('.pgrid canvas[data-l="1"][data-g="3"]'); pg.click(B('poster.size') + '[data-v="9x16"]'); pg.click(B('poster.rec'))
    pg.click(B('poster.size') + '[data-v="4x5"]'); pg.click(B('poster.save'))
    pg.click(B('login.sub') + '[data-id=calc]'); pg.fill('[data-f="rent"]', '2500000'); shot('8_계산기')
    pg.click(B('login.sub') + '[data-id=desk]'); shot('9_사장님_대회중')
    pg.evaluate(DESK, False)
    pg.click(B('login.sub') + '[data-id=live]'); pg.click(B('live.start')); pg.click(B('live.next')); pg.click(B('live.plus')); pg.click(B('live.pause')); shot('9_사장님_현황판')
    pg.click(B('live.resume')); pg.evaluate(DESK, True)
    go_tab(pg, 'live'); shot('10_회원_현황판')
    pg.click('[data-tab=today]'); shot('11_오늘')
    pg.click('[data-tab=pubs]'); pg.click('button[data-pub=x1]'); shot('12_펍한장_포스터')

def board_flow(pg, shot):
    go_tab(pg, 'board'); shot('20_게시판')
    pg.click(B('board.b') + '[data-id=brag]'); shot('21_자랑게시판')
    pg.click('#bd_rows ' + B('board.open') + ':has(.bd-stat) >> nth=0'); shot('22_자랑글'); pg.click(B('board.up'))
    assert pg.locator(B('board.login') + '[data-v=kakao]').count() == 1, '로그인 없이 추천 = 로그인 문이 먼저(설계 18-1)'
    shot('22_로그인문'); pg.click(B('board.login') + '[data-v=kakao]'); pg.click(B('board.up'))
    pg.fill('[data-f="cmt"]', '부럽습니다 축하드려요'); pg.click(B('board.cmt')); pg.click(B('board.share')); shot('22_자랑글_댓글공유')
    pg.click(B('board.back')); pg.click(B('board.b') + '[data-id=all]'); pg.click(B('board.write'))
    pg.click(B('board.wb') + '[data-id=hand]'); pg.click(B('board.wh') + ' >> nth=1'); pg.click(B('board.tpl'))
    pg.fill('[data-f="title"]', '버블에서 AQs 폴드 맞나요'); shot('23_글쓰기'); pg.click(B('board.save')); shot('24_쓴글')
    pg.click(B('board.back')); pg.fill('[data-f="q"]', '버블'); shot('25_검색'); pg.fill('[data-f="q"]', '')
    pg.click(B('board.s') + '[data-v=best]'); shot('26_개념글'); pg.click(B('board.s') + '[data-v=new]')
    pg.click(B('quick.toggle')); shot('27_이동바'); pg.click(B('quick.tab') + '[data-id=pubs]')
    pg.click('button[data-pub=x12]'); shot('28_펍한장_얘기광고')
    pg.click(B('quick.toggle')); pg.click(B('quick.back')); pg.wait_for_timeout(200)

with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge')
    shapes = {'1_폰세로': (390, 844), '2_폴드펼침': (707, 823), '3_넓음': (1100, 800), '4_폰가로': (844, 390)}
    def prep(board):
        cx = b.new_context(viewport={'width': 390, 'height': 844}); pg = cx.new_page(); watch(pg); pg.goto(url)
        noshot = lambda tag, full=False: None
        if board: board_flow(pg, noshot)
        owner_flow(pg, noshot)
        return cx, pg
    if want(1):
        print('① 모양 4가지 × 화면마다 가로 넘침')
        for name, (w, h) in shapes.items():
            cx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1); pg = cx.new_page(); watch(pg); pg.goto(url)
            over = []
            def shot(tag, full=False):
                o = pg.evaluate(OVER)
                if o: over.append(tag + ':' + ','.join(o))
                pg.screenshot(path=str(out / f'{name}_{tag}.png'))
            pg.click('[data-tab=pubs]'); shot('1_펍목록')
            t = pg.evaluate('''()=>{const b=document.getElementById('ad_top'),s=b.querySelector('.ad-slide'),px=q=>{const e=s.querySelector(q);return e?parseFloat(getComputedStyle(e).fontSize):0},bx=s.getBoundingClientRect();
              return {h:b.offsetHeight, who:Math.max(px('.ad-who b'),...[...b.querySelectorAll('.ad-who b')].map(e=>parseFloat(getComputedStyle(e).fontSize))), gtd:px('.ad-gtd'), line:px('.ad-line'), ban:!!s.querySelector('img[src^="front/ad/ban_"]'),
                cut:[...b.querySelectorAll('.ad-who')].filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1).length, inside:[...s.children].every(e=>{const r=e.getBoundingClientRect();return r.top>=bx.top-1&&r.bottom<=bx.bottom+1&&r.right<=bx.right+1})}}''')
            ok((not t['gtd'] or t['gtd'] > t['who']) and (t['who'] > t['line'] if t['who'] else t['ban']) and t['h'] <= h / 5 and not t['cut'] and t['inside'], f"{name} 가로 배너: 높이 {t['h']}(화면의 1/5 = {h // 5} 안) · 글자 크기 보장 금액 {t['gtd']:.0f} > 이름 {t['who']:.0f} > 날짜·장소 {t['line']:.0f} · 이름 잘림 {t['cut']}곳")
            pg.click(B('boost.rule')); shot('1_펍목록_규칙'); pg.click(B('boost.rule'))
            pg.click('button[data-pub=x12]'); shot('2_펍한장')
            pg.click('[data-tab=cal]'); shot('3_달력'); pg.click('.mo-d.now'); shot('3_달력_날펼침')
            pg.click('[data-tab=over]'); shot('3_오버레이'); go_tab(pg, 'easy'); shot('3_간편시작')
            board_flow(pg, shot)
            owner_flow(pg, shot)
            ok(not over, f'{name} 가로 넘침 없음' + (' ← ' + ' / '.join(over) if over else ''))
            if name != '1_폰세로': cx.close()
            else: keep = (cx, pg)

        cx, pg = keep
        print('② 사장님 한 번 입력이 네 군데로 갔나')
        r = pg.evaluate('''()=>{const t=OH.base.all().find(t=>t.출처==='사장님 입력');const lv=OH.BLOCKS.live.test, po=OH.BLOCKS.poster.test;
          return {tour:!!t, today:OH.base.toursOf(null,OH.TODAY).some(x=>x.id===t.id), poster:!!po.made()[t.id], live:!!lv.st()[t.id],
            levels:lv.levels(t).length, brk:lv.levels(t).filter(x=>x.brk).length, combos:po.count(), timer:lv.timer()}}''')
        ok(r['tour'] and r['today'], '넣은 대회가 회원 오늘 일정에 나옴'); ok(r['poster'], '포스터가 올려짐'); ok(r['live'], '현황판 시계가 돎')
        ok(r['levels'] == 14 and r['brk'] == 2, f"레벨 12개 + 휴식 2번으로 풀림(실제 {r['levels']}칸, 휴식 {r['brk']})"); ok(r['combos'] == 24, f"시안 {r['combos']}개")
        cv = pg.evaluate('''()=>{const c=document.querySelector('canvas[data-saved]');if(!c)return 0;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;const s=new Set();for(let i=0;i<d.length;i+=4*97)s.add(d[i]+','+d[i+1]+','+d[i+2]);return s.size}''')
        ok(cv > 20, f'회원 펍 한 장의 포스터가 실제로 그려짐(색 {cv}가지)')

    if want(2):
        if PART == 2: cx, pg = prep(True)
        print('②-2 게시판·이동 바·광고')
        r = pg.evaluate("""()=>{const b=OH.BLOCKS.board.test,q=OH.BLOCKS.quick.test,a=OH.BLOCKS.ad.test,m=b.mine();
          return {mine:m.length, hand:m[0]&&m[0].b, ban:[b.banned('텔레 아이디 주세요 충전'),b.banned('버블에서 폴드')].map(x=>!!x), boards:b.BOARDS.filter(x=>!x.hidden).length,
            stack:q.stack.length, rooms:q.ROOMS.length, ads:a.ADS.length, pubs:document.querySelectorAll('#ad_top .ad-pub').length+a.ADS.filter(x=>x.pub).length, seen:Object.values(a.cnt()).reduce((s,x)=>s+x.보임,0),
            flow:[...document.querySelectorAll('#adslot #ad_top .ad-run>.ad-slide')].filter(e=>e.classList.contains('ban')?e.querySelector('img[src^="front/ad/ban_"]')&&/^광고 · .+ · .+/.test(e.getAttribute('aria-label')):e.querySelector('.ad-who b')&&(e.querySelector('.ad-gtd')||!OH.h.hostMoney())&&e.querySelector('.ad-line')).length, bans:document.querySelectorAll('#ad_top .ad-slide.ban').length, img:document.querySelectorAll('#ad_top img:not([src^="광고안내/로고/"]):not([src^="펍로고/"]):not([src^="front/ad/art_"]):not([src^="front/ad/ban_"]),#ad_top canvas,#ad_top video').length, sec:a.SLIDE_SEC,
            made:a.ADS.filter(x=>x.gtd||x.day||x.place).length, emp:document.querySelectorAll('#ad_top .ad-fact .emp').length, names:a.ADS.filter(x=>!x.pub).map(x=>x.who), roomUrl:q.ROOMS.filter(x=>/^https:\/\/open\.kakao\.com\/o\//.test(x.url)).length, room0:q.ROOMS[0].name,
            app:[b.banned('온라인 포커 앱 새틀라이트로 참가권 땄어요'),b.banned('총판 구합니다')].map(x=>!!x)}}""")
        ok(r['mine'] == 1 and r['hand'] == 'hand', f"쓴 글이 내 글에 남음({r['mine']}개, 핸드 질문)"); ok(r['ban'] == [True, False], '홍보·머니 거래 말은 막고 보통 글은 통과')
        lk = pg.evaluate("()=>{const b=OH.BLOCKS.board.test; return [b.banned('영상 보세요 https://youtu.be/abc123'), b.banned('일정은 overlayhunter.kr/schedule/2026-12-23/ 참고'), b.banned('여기 가입 https://example-site.com/join')].map(x=>!!x)}")
        ok(lk == [False, False, True], f'글 속 주소 = 유튜브·우리 주소만 통과, 다른 주소는 막힘(설계 18장): {lk}')
        ok(r['boards'] == 6, f"게시판 {r['boards']}개(+공지 고정)"); ok(r['stack'] > 3 and r['rooms'] == 2, f"이동 바가 지나온 자리 {r['stack']}곳 기억 · 카톡방 자리 {r['rooms']}개")
        ok(r['ads'] == 7 and r['pubs'] == 0 and r['seen'] > 0 and r['flow'] == 7, f"맨 위 띠 = 메인 1 + 대회사 5 + 포커룰루 = {r['ads']}칸, 제휴 펍 칸 {r['pubs']}개, 대회사 가로 배너 {r['flow']}칸 모두 현수막 그림 + 읽어 주는 글(현수막 {r['bans']}칸) 또는 이름 + 날짜·장소 줄(띠가 보인 화면 {r['seen']} 기록)")
        앞 = [w for w, s, e in [('APL', '2026-12-23', '2026-12-27'), ('WPL', '2026-12-20', '2027-01-03'), ('적토마의 K스타오디션', '2026-12-30', '2027-01-03')] if s <= D0 <= e]
        ok(r['names'] == 앞 + [w for w in ['적토마의 K스타오디션', 'WPL', 'APS', 'AWS', '러너1', 'APL', '포커룰루'] if w not in 앞], f"띠 순서 = 대회 기간인 대회사(APL → WPL → 적토마) 먼저 → 메인 → 나머지: {r['names']}")
        ok(r['img'] == 0 and 5 <= r['sec'] <= 7, f"띠에 그림은 받은 로고와 가로 배너 그림만(세로 포스터 통째 ❌) · 한 칸 {r['sec']}초")
        ok(r['made'] == 2 and (r['emp'] == 0 if r['bans'] == 7 else r['emp'] <= 10), f"받은 금액·날짜가 없는 칸은 지어내지 않고 '자리'로 보임({r['emp']}줄) · 날짜·장소가 채워진 곳 {r['made']}곳")
        nx = pg.evaluate("()=>{const g=w=>OH.BLOCKS.ad.test.ADS.find(x=>x.who===w),n=w=>(x=>x?x.day+' '+x.time:'')(g(w).next);return {aps:n('APS'),r1:n('러너1'),apl:g('APL').lead}}")
        if D0 == '2026-12-24': ok(nx['aps'] == '2026-12-26 13:00' and nx['r1'].endswith('14:00') and nx['apl'].startswith('총 19억 GTD · 12/23~27'), f'띠의 다음 대회 = 별명까지 찾음(APS·러너1), 앞포스터 기간이면 기간·금액 먼저: {nx}')
        fx = pg.evaluate("()=>OH.BLOCKS.ad.test.ADS.filter(x=>x.day||x.place||x.gtd).map(x=>[x.who,x.day,x.place,x.gtd||''])")
        ok(sorted(fx) == [['APL', '12/23~27', '세종대학교 광개토관', ''], ['적토마의 K스타오디션', '12/30~1/3', '', '']], f"띠의 날짜·장소 = 대회사일정 자료 그대로(금액 없음): {fx}")
        c3 = b.new_context(viewport={'width': 390, 'height': 780}); p3 = c3.new_page(); watch(p3); p3.goto(url); p3.wait_for_timeout(500)
        sp = p3.evaluate('''()=>{const e=document.getElementById('spon'),t=document.querySelector('#list .tt-c'),a=document.getElementById('ad_top'),n=document.getElementById('nav');if(!e||!t)return null;const R=x=>x.getBoundingClientRect();
          return {h:Math.round(R(e).height),order:R(a).bottom<=R(e).top&&R(e).bottom<=R(t).top,row:R(t).bottom<=Math.min(innerHeight,n.offsetParent||getComputedStyle(n).position==='fixed'?R(n).top:innerHeight),fold:(g=>!g||R(t).bottom<=R(g).top)(document.querySelector('#list .hgrp')),who:[...e.querySelectorAll('.sp-c')].map(x=>x.dataset.who),empty:[...e.querySelectorAll('.sp-b')].filter(x=>!x.textContent.trim()).length,over:[...document.querySelectorAll('.rc-s button')].length}}''')
        ok(sp and sp['order'] and sp['h'] <= 250 and sp['row'] and sp['fold'] and sp['who'] and not sp['empty'], f'대회사 칸: 광고 띠 다음 · 첫 매장 줄보다 위 · 높이 250 안 · 390x780 에서 첫 매장 줄도 보임 {sp}')
        ok(not p3.evaluate(OVER), '대회사 칸이 화면 옆으로 안 넘침')
        ov = p3.evaluate("()=>{const d=document.createElement('div');d.innerHTML=OH.BLOCKS.spon.test.over();const a=new Set(),T=OH.TODAY;OH.BLOCKS.spon.test.todayWho().forEach(w=>a.add(w));return {got:[...d.querySelectorAll('button')].map(x=>x.dataset.who),n:a.size}}")
        ok(len(set(ov['got'])) == min(2, ov['n']), f'오버레이 화면 대회사 두 줄 = 서로 다른 대회사(오늘 남은 대회가 있는 곳 {ov["n"]}): {ov["got"]}'); c3.close()
        pg.click('[data-tab=pubs]')
        s = pg.evaluate('''async()=>{const a=OH.BLOCKS.ad.test,run=document.querySelector('#ad_top .ad-run'),no=()=>document.querySelector('.ad-no').textContent,w=run.clientWidth,o={};
          const at=()=>Math.round(run.scrollLeft/w), wait=ms=>new Promise(r=>setTimeout(r,ms));
          for(let i=0,n=0;i<60&&n<4;i++){if(a.cur()===0&&run.scrollLeft===0)n++;else{n=0;run.scrollTo({left:0,behavior:'instant'})}await wait(60)} a.tick(); await wait(700); o.auto=[a.cur(),at(),no()];
          a.hold(true); a.tick(); await wait(300); o.held=a.cur(); a.hold(false);
          run.scrollTo({left:4*w,behavior:'instant'}); await wait(150); o.swipe=[a.cur(),no()];
          for(let i=0;i<3;i++)a.step(); await wait(150); o.wrap=[a.cur(),at()];
          a.step(); a.step(); document.querySelector('[data-tab=cal]').click(); await wait(80); document.querySelector('[data-tab=pubs]').click(); await wait(80);
          const r2=document.querySelector('#ad_top .ad-run'); o.keep=[a.cur(),Math.round(r2.scrollLeft/r2.clientWidth)]; return o}''')
        ok(s['auto'] == [1, 1, '⏸ 2/7'], f"때가 되면 다음 칸으로 한 칸 넘어감({s['auto']})"); ok(s['held'] == 1, '손·마우스를 대고 있으면 안 넘어감')
        ok(s['swipe'] == [4, '⏸ 5/7'], f"손으로 밀어 넘기면 몇 번째인지 따라감({s['swipe']})"); ok(s['wrap'] == [0, 0], f"마지막 칸 다음 = 첫 칸({s['wrap']})")
        ok(s['keep'] == [2, 2], f"다른 메뉴에 다녀와도 보던 칸 그대로({s['keep']})")
        c2 = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce'); p2 = c2.new_page(); watch(p2); p2.goto(url)
        s = p2.evaluate('''async()=>{const a=OH.BLOCKS.ad.test;a.tick();await new Promise(r=>setTimeout(r,300));const run=document.querySelector('#ad_top .ad-run');return [a.cur(),run.scrollWidth>run.clientWidth*5]}''')
        ok(s == [0, True], "'움직임 줄이기' 켠 기기 = 저절로 안 넘어감 · 손으로 밀어 볼 수는 있음"); c2.close()
        c2 = b.new_context(viewport={'width': 1100, 'height': 800}); p2 = c2.new_page(); watch(p2); p2.goto(url); p2.click('[data-tab=pubs]')
        A = 'OH.BLOCKS.ad.test'; cur = lambda: p2.evaluate(f"()=>{A}.cur()"); tick = lambda: (p2.evaluate(f"()=>{A}.tick()"), p2.wait_for_timeout(900))
        seen = lambda: p2.evaluate(f"()=>({A}.cnt().top||{{}}).보임||0")
        p2.hover('#ad_top .ad-run'); tick(); a0 = cur(); p2.mouse.move(600, 600); tick(); a1 = cur()
        ok(a0 == 0 and a1 == 1, f'진짜 마우스: 올려 두면 안 넘어감({a0}) · 치우면 넘어감({a1})')
        p2.click('#ad_top .ad-slide >> nth=1'); p2.locator(B('ad.close')).first.click() if p2.locator(B('ad.close')).count() else None; p2.mouse.move(600, 600); tick(); a2 = cur()
        ok(a2 == 2, f'광고 칸을 누른 뒤에도 띠가 멈춰 있지 않음(다음 칸 {a2})')
        p2.click(B('ad.pause')); tick(); a3 = cur(); lab = p2.inner_text('.ad-no'); p2.click(B('ad.pause')); p2.mouse.move(600, 600); tick(); a4 = cur()
        ok(a3 == 2 and lab.startswith('▶') and a4 == 3, f'멈춤 단추: 누르면 안 넘어감({a3} · {lab}) · 다시 누르면 넘어감({a4})')
        p2.click('[data-tab=pubs]')
        n0 = seen(); p2.click(B('boost.rule')); p2.click(B('boost.rule')); p2.click('[data-tab=pubs]'); n1 = seen(); p2.click('[data-tab=cal]'); n2 = seen()
        ok(n1 == n0 and n2 == n0 + 1, f'보임 셈: 같은 화면을 다시 그려도 안 늘고(+{n1 - n0}) 메뉴가 바뀌면 +{n2 - n1}')
        go_tab(p2, 'owner'); gone = p2.evaluate("()=>!document.getElementById('ad_top') && !document.body.classList.contains('ad-on')"); p2.click('[data-tab=pubs]')
        v = p2.evaluate(f"()=>{{const run=document.querySelector('#ad_top .ad-run');return [{A}.cur(),Math.round(run.scrollLeft/run.clientWidth),{A}.timerOn(),document.querySelectorAll('#ad_top .ad-slide[tabindex=\"0\"]').length,document.querySelectorAll('#ad_top .ad-slide[aria-hidden=false]').length]}}")
        ok(gone and v == [3, 3, True, 1, 1], f'사장님 화면(띠 뗌) 다녀와도 보던 칸 그대로 · 시계 돎 · 키보드·화면 읽기는 지금 칸 하나만({v})'); c2.close()
        for (w, h, txt) in [(320, 640, 'GTD 자리'), (320, 640, 'GTD 1억 5천만'), (390, 844, '보장 1억 5천만 원'), (1280, 560, '보장 1억 5천만 원')]:
            c2 = b.new_context(viewport={'width': w, 'height': h}); p2 = c2.new_page(); watch(p2); p2.goto(url)
            v = p2.evaluate('''(txt)=>{document.querySelectorAll('#ad_top .ad-gtd').forEach(e=>{e.textContent=txt});OH.BLOCKS.ad.test.fit();const b=document.getElementById('ad_top');
              return {h:b.offsetHeight, cut:[...b.querySelectorAll('.ad-gtd,.ad-who')].filter(e=>e.scrollWidth>e.clientWidth+1).length, over:document.documentElement.scrollWidth>innerWidth,
                small:[...b.querySelectorAll('.ad-slide:not(.ad-pub):not(.ban)')].filter(s=>parseFloat(getComputedStyle(s.querySelector('.ad-gtd')).fontSize)<=parseFloat(getComputedStyle(s.querySelector('.ad-who b')).fontSize)).length}}''', txt)
            top = max(h / 5, min(w / 7.8, 160) + 2) if w >= 600 else h / 5
            ok(v['h'] <= top and not v['cut'] and not v['over'] and not v['small'], f"{w}x{h} 시험글 금액 '{txt}'({len(txt)}자): 모든 칸 안 잘림(잘림 {v['cut']}) · 금액이 이름보다 큼(어김 {v['small']}) · 띠 높이 {v['h']} ≤ {int(top)}"); c2.close()
        ok(r['roomUrl'] == 2 and r['room0'] == '오사방 2번 방', f"오사방 방 단추 3개 모두 주소 있음 · 맨 앞 = {r['room0']}")
        ok(r['app'] == [False, True], '포커 앱 얘기는 통과, 총판 글은 막음')
        go_tab(pg, 'board'); ok(pg.evaluate("()=>!!document.getElementById('ad_top')"), '게시판 맨 위에 광고 띠'); pg.click(B('board.write'))
        ok(pg.evaluate("()=>!document.getElementById('ad_top') && !!document.querySelector('[data-f=title]')"), '로그인한 뒤 글쓰기 = 바로 글쓰기 화면 · 광고 없음'); pg.click(B('board.logout'))
        pg.click(B('board.write')); pg.screenshot(path=str(out / '1_폰세로_23_로그인문_글쓰기.png'))
        r = pg.evaluate("()=>({gate:!!document.querySelector('.bd-gate'), title:!!document.querySelector('[data-f=title]'), ad:!!document.getElementById('ad_top'), btn:[...document.querySelectorAll('[data-b=\"board.login\"]')].map(e=>e.dataset.v), rows:OH.BLOCKS.board.test.listPosts().length})")
        ok(r['gate'] and not r['title'] and not r['ad'], '로그인 전 글쓰기 = 로그인 문이 먼저 뜸(글 칸 없음 · 광고 없음)'); ok(r['btn'] == ['kakao', 'google'], f"로그인 단추 순서 = 카카오 먼저 · 구글 둘째({r['btn']})")
        pg.click(B('board.cancel')); ok(pg.evaluate("()=>!!document.getElementById('bd_rows') && document.querySelectorAll('#bd_rows [data-b=\"board.open\"]').length>0"), '로그인 없이도 게시판 읽기는 그대로')
        pg.click('#bd_rows ' + B('board.open') + ' >> nth=-1'); pg.click(B('board.report'))
        ok(pg.evaluate("()=>!!document.querySelector('.bd-gate')"), '로그인 없이 신고 = 로그인 문이 먼저(설계 18-1)'); pg.click(B('board.cancel'))
        if pg.locator('#bd_rows').count() == 0: pg.click(B('board.back'))
        pg.click(B('board.write')); pg.click(B('board.login') + '[data-v=google]'); ok(pg.evaluate("()=>!!document.querySelector('[data-f=title]') && OH.BLOCKS.board.test.me().login==='google'"), '문에서 단추를 누르면 쓰던 자리(글쓰기)로 이어짐'); pg.click(B('board.cancel'))
        go_tab(pg, 'owner'); ok(pg.evaluate("()=>!document.getElementById('ad_top')"), '사장님 화면에는 광고 없음')

        VISIT0 = '''(off)=>{const n0=OH.errs.length,res=[];for(const t of ['today','cal','over','pubs','live','board','bank','sat','quiz','easy','more','owner']){OH.S.tab=t;OH.S.pub=(t==='pubs'?'x1':null);OH.render();
            res.push(OH.S.tab+':'+document.getElementById('list').innerText.length)}return {res,err:OH.errs.slice(n0)}}'''
        print('③ 계산·시계 숫자')
        c = pg.evaluate('()=>OH.BLOCKS.calc.test.calc({})')
        ok(c['per'] == 350000 and c['need'] == 1 and c['month'] == 14200000 and c['beEntry'] == 25, f"계산기 기본값: 타임당 {c['per']:,} · 하루 {c['need']}타임 · 월 {c['month']:,} · 본전 {c['beEntry']}명")
        c = pg.evaluate('()=>OH.BLOCKS.calc.test.calc({entry:20})')
        ok(c['per'] == -150000 and c['need'] is None, f"엔트리 20명이면 타임당 {c['per']:,} → '돌릴수록 손해'")
        lv = pg.evaluate('''()=>{const T={구조:[{부터:1,까지:2,분:10},{부터:3,까지:4,분:5}],휴식n:2,휴식분:3},P=OH.BLOCKS.live.test.pos,s=m=>({t0:0,pausedAt:null,paused:0,adj:0}),
          at=m=>{const p=P(T,s(),m*60000);return (p.cur.brk?'휴식':'Lv'+p.cur.lv)+' '+Math.round(p.left/60000)+(p.end?' 끝':'')};
          const pz=P(T,{t0:0,pausedAt:5*60000,paused:0,adj:0},99*60000);return [at(0),at(9),at(10),at(20),at(22),at(23),at(29),at(40),'멈춤 Lv'+pz.cur.lv+' '+Math.round(pz.left/60000)]}''')
        ok(lv == ['Lv1 10', 'Lv1 1', 'Lv2 10', '휴식 3', '휴식 1', 'Lv3 5', 'Lv4 4', 'Lv4 0 끝', '멈춤 Lv1 5'], '시계: ' + ' / '.join(lv))

        print('③-2 검수 흠 고친 것(다시 생기면 여기서 걸림)')
        r = pg.evaluate('''()=>{const A=OH.BLOCKS.live, T=A.test, t=OH.base.all().find(t=>t.출처==='사장님 입력'), id=t.id, P=()=>T.pos(t,T.st()[id],Date.now());
          const lab=p=>(p.cur.brk?'휴식':'Lv'+p.cur.lv)+' '+Math.round(p.left/1000);
          A.act('end',{id}); A.act('start',{id}); A.act('next',{id}); const a=lab(P()); A.act('plus',{id}); const b=lab(P()); A.act('minus',{id}); A.act('minus',{id}); const c=lab(P());
          A.act('undo',{id}); const d=lab(P()); return [a,b,c,d]}''')
        ok(r == ['Lv2 1200', 'Lv2 1260', 'Lv2 1140', 'Lv2 1200'], '현황판 ±1분이 이 레벨 길이만 바꿈(앞 레벨로 안 돌아감): ' + ' / '.join(r))
        r = pg.evaluate('''()=>{const t=OH.base.all().find(t=>t.출처==='사장님 입력'), c=OH.BLOCKS.login.test.check;
          const d=n=>({날짜:OH.TODAY,이름:n,시작:'19:00',레지마감:'21:00',바이인원:'1',덧말:'',프라이즈:'',기타:'',구조:[{부터:1,까지:2,분:10}]});
          return {fee:t.참가비, ban:c(d('카지노 나이트')).bad.length, ok:c(d('수요 딥스택')).bad.length, app:c(d('온라인 홀덤 앱 새틀라이트')).bad.length, chong:c(d('총판 모집 토너')).bad.length}}''')
        ok(r['fee'] == '50,000원 · 매장이용권 5장', f"바이인 금액 + 덧말이 둘 다 나옴({r['fee']})"); ok(r['ban'] == 1 and r['ok'] == 0, '대회 이름 금지어는 저장 전에 막고 보통 이름은 통과'); ok(r['app'] == 0 and r['chong'] == 1, "사장님 입력: '온라인 홀덤' 말은 통과(합법 앱) · 총판은 막음")
        go_tab(pg, 'cal'); pg.click(B('month.move') + '[data-n="1"]')
        r = pg.evaluate('''()=>{const far=OH.base.all().filter(t=>t.날짜.slice(0,7)>OH.TODAY.slice(0,7)).map(t=>t.날짜)[0]; if(!far) return {far:null};
          const b=document.querySelector('.mo-d[data-d="'+far+'"]:not(.out) small'); return {far, n:b?b.textContent.trim().replace('개',''):''}}''')
        ok(r['far'] is None or (r['n'] and r['n'].isdigit()), f"달력 › 로 다음 달 대회에 닿음({r['far']} · {r.get('n')}개)"); pg.click(B('month.move') + '[data-n="0"]')
        r = pg.evaluate('''()=>{OH.S.tab='pubs';OH.S.pub=null;OH.render();const B=OH.base,cl=B.pubs.filter(p=>p.등급==='가맹'&&B.closedOn(p.id,OH.TODAY)).length;
          return {cl, bigClosed:document.querySelectorAll('.card.closed.big').length, foot:!!document.getElementById('foot19')}}''')
        ok(r['bigClosed'] == 0, f"휴무인 가맹 펍은 크게 띄우지 않음(오늘 휴무 가맹 {r['cl']}곳)"); ok(r['foot'], '19세·1336 안내가 껍데기 바닥줄에 있음')
        p3 = cx.new_page(); watch(p3); p3.goto(url)
        bad = p3.evaluate('''()=>{const out=[];for(const v of ['null','{}','"글자"','[null,3,{"id":"z"}]']){
          for(const k of ['바탕_대회','현황판_상태','포스터_만든것','게시판_글','게시판_덧','게시판_나','게시판_쓰던글','광고_셈','로그인_펍','즐겨찾기','알림_설정','리모컨','리모컨_설정','리모컨_나'])localStorage.setItem('oh_'+k,v);out.push(v)}return out}''')
        for v in bad:
            p3.evaluate("(v)=>{for(const k of ['바탕_대회','현황판_상태','포스터_만든것','게시판_글','게시판_덧','게시판_나','게시판_쓰던글','광고_셈','로그인_펍','즐겨찾기','알림_설정','리모컨','리모컨_설정','리모컨_나'])localStorage.setItem('oh_'+k,v)}", v)
            p3.reload(); r = p3.evaluate(VISIT0, [])
            blank = [x for x in r['res'] if x.split(':')[1] == '0']
            ok(not r['err'] and not blank, f"저장 서랍이 {v} 로 깨져도 모든 화면이 뜸" + (f" ← {r['err'] or blank}" if (r['err'] or blank) else ''))
        p3.evaluate("()=>OH.store.wipe()"); p3.close()

    if want(3):
        if PART == 3: cx, pg = prep(False)
        print('④ 블록 하나씩 끄기 → 나머지 화면 전부 정상')
        VISIT = '''(off)=>{const M=OH.MODULES;M.forEach(m=>{if(!m.empty)m.on=!off.includes(m.key)});const n0=OH.errs.length,res=[];
          for(const t of ['today','cal','over','pubs','live','board','bank','sat','quiz','easy','more','owner']){OH.S.tab=t;OH.S.pub=(t==='pubs'?'x1':null);OH.render();
            res.push(OH.S.tab+':'+document.getElementById('list').innerText.length+':'+document.getElementById('detail').innerText.length)}
          const subs=[...document.querySelectorAll('[data-b="login.sub"]')].map(e=>e.dataset.id);
          for(const s of subs){document.querySelector('[data-b="login.sub"][data-id="'+s+'"]').click()}
          return {res, nav:document.querySelectorAll('#nav button').length, subs, err:OH.errs.slice(n0), timer:OH.BLOCKS.live?OH.BLOCKS.live.test.timer():null,
            big:document.querySelectorAll('.card.big').length, over:(%s)()}}''' % OVER
        for k in KEYS:
            r = pg.evaluate(VISIT, [k])
            blank = [x for x in r['res'] if x.split(':')[1] == '0']
            ok(not r['err'] and not blank and not r['over'], f"끔 {k:7s} → 메뉴 {r['nav']}개 · 사장님 메뉴 {r['subs']}" + (f" ← {r['err'] or blank or r['over']}" if (r['err'] or blank or r['over']) else ''))
            if k == 'live': ok(r['timer'] is False, '   현황판을 끄면 뒤에서 돌던 시계도 멈춤')
            if k == 'ad': ok(pg.evaluate("()=>!document.querySelector('.ad,#ad_top,.ad-side') && !document.body.classList.contains('ad-on') && document.getElementById('adslot').offsetHeight===0"), '   광고를 끄면 맨 위 띠·글 사이·좌우 자리가 전부 사라지고 띠 높이도 0')
            if k == 'desk': ok('live' in r['subs'] and 'desk' not in r['subs'], "   리모컨을 끄면 '대회 중'이 사라지고 예전 '현황판' 메뉴가 돌아옴")
            if k == 'quick': ok(pg.evaluate("()=>{const e=document.getElementById('oq');return !e||!e.offsetParent}"), '   이동 바를 끄면 떠 있는 단추가 사라짐')
        pg.evaluate(VISIT, ['boost']); pg.evaluate("()=>{OH.S.tab='pubs';OH.S.pub=null;OH.render()}")
        ok(pg.evaluate("()=>document.querySelectorAll('.card.big').length") == 0, '   띄우기를 끄면 모든 펍 카드가 같은 크기'); pg.screenshot(path=str(out / '1_폰세로_13_띄우기끔.png'))
        r = pg.evaluate(VISIT, KEYS)
        ok(not r['err'] and r['nav'] == 1 and int(r['res'][0].split(':')[1]) > 0, f"전부 끔 → 메뉴 {r['nav']}개(오늘만), 오늘 화면은 뜸"); pg.screenshot(path=str(out / '1_폰세로_14_전부끔.png'))
        r = pg.evaluate(VISIT, [])
        ok(not r['err'] and r['nav'] == 6 and r['subs'] == ['desk', 'tour', 'poster', 'engine', 'calc', 'setup', 'kakao', 'shop'], f"전부 켬(리모컨이 켜지면 '현황판' 자리에 '대회 중') → 메뉴 {r['nav']}개 · 사장님 메뉴 {len(r['subs'])}개")

        print('⑤ 블록 파일을 아예 빼기 → 나머지는 그대로')
        src = (here / 'index.html').read_text(encoding='utf-8')
        for f in ['b_map', 'map_skin', 'map_data', 'b_owner', 'b_poster', 'b_calc', 'b_live', 'b_boost', 'b_board', 'b_quick', 'b_ad', 'b_spon', 'b_online_data', 'b_sat', 'b_mine', 'b_my', 'b_kakao', 'b_seo', 'data_sat', '글페이지/주소표', 'b_bank', 'b_month', 'data_month', 'b_over', 'data_over', 'b_easy', 'b_play', 'play_data', 'b_est', 'b_show', 'b_help', 'b_desk', 'b_desknet', 'b_setup'] + (['b_hero'] if (here / 'b_hero.js').exists() else []):
            tmp = here / f'_빼기시험{PART}_{f.replace("/", "_")}.html'

            cut, n = re.subn(rf'<script src="{re.escape(f)}\.js"[^>]*></script>', '', src)
            if not n and (here / f'{f}.js').exists(): ok(False, f'{f}.js 를 부르는 줄이 index.html 에 없음 — 빼기 시험이 헛돎')
            tmp.write_text(cut, encoding='utf-8')
            try:
                p2 = cx.new_page(); watch(p2); p2.goto(tmp.as_uri() + PIN)
                r = p2.evaluate(VISIT, [])
                blank = [x for x in r['res'] if x.split(':')[1] == '0']
                ok(not r['err'] and not blank, f"{f}.js 없음 → 메뉴 {r['nav']}개 · 사장님 메뉴 {r['subs']}" + (f" ← {r['err'] or blank}" if (r['err'] or blank) else ''))
                p2.close()
            finally:
                tmp.unlink()

        print('⑥ 포스터 실제 크기로 뽑기(눈으로 볼 것)')
        pg.evaluate(VISIT, []); pg.evaluate('()=>document.fonts.ready')
        for i, (l, g, size) in enumerate([(0, 0, '4x5'), (1, 1, '4x5'), (2, 2, '4x5'), (3, 3, '4x5'), (0, 4, '9x16'), (1, 5, '9x16'), (2, 0, '9x16'), (3, 1, '9x16')]):
            long = i in (1, 6)
            d = pg.evaluate('''([l,g,size,long])=>{const t=Object.assign({},OH.base.all().find(t=>t.출처==='사장님 입력'));
              if(long){t.이름='오버레이 사냥꾼배 연말 왕중왕전 슈퍼 딥스택 챔피언십 파이널';t.보장='1,000만 GTD + 시리즈 시트 10장';t.참가비='매장이용권 10장 (리바인 5장)'}
              if(long)t.구조=[{부터:1,까지:6,분:20},{부터:7,까지:12,분:15},{부터:13,까지:18,분:12},{부터:19,까지:30,분:10}];
              const c=document.createElement('canvas');const cut=OH.BLOCKS.poster.test.draw(c,t,OH.base.pubById[t.펍],{l,g,size,sat:l%2===1,satName:'○○ 포커 투어'},1);return [c.toDataURL('image/png'),cut]}''', [l, g, size, long])
            d, cut = d
            ok(not cut, f"   포스터 {i + 1}(틀{l + 1}·{size}{'·긴 글' if long else ''}) 잘린 줄 없음" + (f' ← {cut}' if cut else ''))
            (out / f'포스터_{i + 1}_틀{l + 1}_배경{g + 1}_{size}{"_긴글" if long else ""}.png').write_bytes(base64.b64decode(d.split(',')[1]))
        r = pg.evaluate("()=>{const c=OH.BLOCKS.calc.test;return [c.moneyOf('300만 GTD'),c.moneyOf('1,000만 GTD + 시트'),c.moneyOf('12T GTD'),c.moneyOf('시트 10장 + 300만'),c.moneyOf('1천5백만'),c.moneyOf('1억 5천만 GTD'),c.moneyOf('50000원'),c.hoursOf({구조:[{부터:1,까지:6,분:20},{부터:7,까지:12,분:15}],휴식n:4,휴식분:10})]}")
        ok(r == [3000000, 10000000, None, 3000000, 15000000, 150000000, 50000, 4], f'계산기 가져오기: 프라이즈 글 → 돈, 구조 → 시간 {r}')
        print('  포스터 8장 → 찍은것\\포스터_*.png')

        print('⑦ 5차: 새틀 잇기 · 즐겨찾기/알림 · 사장님 한 번 입력 → 카톡 글 · 검색 문(글 페이지)')
        pg.evaluate(VISIT, [])
        r = pg.evaluate('''()=>{const T=OH.BLOCKS.sat.test,id=n=>(T.match(n)||{}).id||null,S=k=>T.SERIES.find(s=>s.id===k);
          return {a:id('ORCA 새틀라이트 12T GTD'),b:id('ORCA CHAMPIONSHIP'),c:id('APL WPL 통합 새틀'),d:id('수요 딥스택 새틀'),e:id('APL 60 TICKETS GTD + 라쿤포인트'),f:id('러너원 시트권 3장'),
            m:T.isMain('ORCA CHAMPIONSHIP',S('orca')), m2:T.isMain('ORCA 새틀라이트',S('orca')), rule:T.RULE.length}}''')
        ok(r['a'] == 'orca' and r['e'] == 'apl' and r['f'] == 'r1', f"새틀: 이름에 새틀 낱말 + 큰 대회 하나면 이음({r['a']}·{r['e']}·{r['f']})")
        ok(r['b'] is None and r['c'] is None and r['d'] is None, '새틀: 본 대회·큰 대회 둘·큰 대회 없음은 잇지 않음(애매하면 안 이음)')
        ok(r['m'] is True and r['m2'] is False and r['rule'] >= 4, '새틀: 본 대회는 따로 가려냄 · 잇는 기준 글이 있음')
        r = pg.evaluate('''()=>{const L=OH.BLOCKS.sat.test.links(),o=L.find(x=>x.s.id==='orca'),ord=L.map(x=>(x.ally?'0':'1')+x.near);
          const flat=o.pubs.map(g=>g.p), ga=flat.map(p=>p.등급==='가맹'?0:1);
          return {pubs:flat.map(p=>p.id), n:o.sats.length, past:o.sats.some(t=>t.날짜<OH.TODAY), sorted:ord.join()===[...ord].sort().join(), gaFirst:ga.join()===[...ga].sort().join(), mains:o.mains.length}}''')
        ok('x3' in r['pubs'] and r['n'] >= 1 and not r['past'] and r['mains'] >= 1, f"새틀: ORCA 한 장에 새틀 여는 펍 {r['pubs']} · 새틀 {r['n']}개(오늘부터) · 본 대회 {r['mains']}개")
        ok(r['sorted'] and r['gaFirst'], '새틀: 큰 대회 = 함께하는 대회사 먼저, 그 안에서 가까운 새틀 순 · 펍 = 가맹 띄우기 순서 그대로')
        pg.click('[data-tab=today]'); pg.click(B('month.list')); n = pg.locator('#list .tag.sat').count()
        ok(n >= 1, f'오늘 화면 대회 줄에 ○○ 새틀 딱지 {n}개')

        pg.locator('#list .orow:has(.ohead .tag.sat) .ohead >> nth=0').locator('.tag.sat').click(force=True)
        ok(pg.evaluate("()=>OH.S.tab==='today'&&!!document.querySelector('#list .obody [data-b=\\\"sat.go\\\"]')"), '딱지 자리를 누르면 줄이 펼쳐지고 그 안에 새틀 펍 보기 단추')
        pg.click('#list .obody [data-b="sat.go"] >> nth=0')
        r = pg.evaluate("()=>({tab:OH.S.tab,f:OH.BLOCKS.sat.test.focus(),box:!!document.querySelector('.sat-box.sat-on'),over:(%s)()})" % OVER)
        ok(r['tab'] == 'sat' and r['f'] and r['box'] and not r['over'], f"펼친 칸의 새틀 단추를 누르면 새틀 화면의 그 큰 대회 칸으로({r['f']})"); pg.screenshot(path=str(out / '5차_1_새틀.png'), full_page=True)
        pg.click(B('sat.rule')); ok('잇지 않음' in pg.inner_text('#list'), "새틀 화면에서 '잇는 기준'을 글로 볼 수 있음"); pg.click(B('sat.rule'))
        pid = pg.get_attribute('#list .sat-pub a >> nth=0', 'data-id'); pg.click('#list .sat-pub a >> nth=0')
        r = pg.evaluate("()=>({tab:OH.S.tab,pub:OH.S.pub,d:document.getElementById('detail').innerText.length})")
        ok(r['tab'] == 'pubs' and r['pub'] == pid and r['d'] > 30, f"새틀 화면에서 펍 이름을 누르면 그 펍 한 장이 열림({r['pub']})")
        r = pg.evaluate('''()=>{const T=OH.BLOCKS.sat.test,id=n=>(T.match(n)||{}).id||null;
          return [id('ORCAS 새틀'),id('KAPLAN 새틀라이트'),id('WPL 데일리 · 시트권 사용 가능'),id('티켓 이벤트 APL'),id('R1새틀'),id('러너원 티켓 2장'),id('APL새틀')]}''')
        ok(r[:4] == [None, None, None, None] and r[4:] == ['r1', 'r1', 'apl'], f'새틀: 딴 낱말 속 글자(ORCAS·KAPLAN)·장수 없는 티켓/시트권은 잇지 않음, 붙여 쓴 이름은 이음 {r}')
        import importlib.util as _iu
        _sp = _iu.spec_from_file_location('hp5_gp', str(here / '없는대본.py')); gp = _iu.module_from_spec(_sp); _sp.loader.exec_module(gp)
        RS = gp.load_js(str(here / 'data_sat.js'), 'OH_SAT'); _sat = re.compile(RS['새틀낱말'], re.I); _ser = [(x['id'], re.compile(gp.edge(x['pat']), re.I)) for x in RS['큰대회']]
        def pym(n):
            if not _sat.search(n): return None
            h = [i for i, rx in _ser if rx.search(n)]; return h[0] if len(h) == 1 else None
        names = pg.evaluate("()=>OH.base.all().map(t=>String(t.이름||''))") + ['R1새틀', 'R1 새틀', 'ORCAS 새틀', 'KAPLAN 새틀라이트', 'WPL 데일리 · 시트권 사용 가능', '러너원 시트권 3장', 'APL새틀', 'apl 60 tickets gtd', 'JAPAN OPEN POKER TOUR 새틀', 'APL WPL 새틀']
        js = pg.evaluate("(ns)=>ns.map(n=>(OH.BLOCKS.sat.test.match(n)||{}).id||null)", names); diff = [n for n, a_ in zip(names, js) if a_ != pym(n)]
        ok(not diff, f'새틀: 화면(자바스크립트)과 글 페이지(파이썬)가 이름 {len(names)}개를 똑같이 이음' + (f' ← 다름 {diff[:3]}' if diff else ''))
        r = pg.evaluate('''()=>{const A=OH.base.all(),base=A.find(t=>t.날짜>=OH.TODAY),ga=OH.base.pubs.filter(p=>p.등급==='가맹'),no=OH.base.pubs.filter(p=>p.등급!=='가맹').sort((a,b)=>a.이름.localeCompare(b.이름,'ko'))[0];
          const far=OH.h.addDay(OH.TODAY,9), near=OH.TODAY;
          const mk=(id,nm,pub,d)=>OH.base.saveTour(Object.assign({},base,{id,이름:nm,펍:pub,날짜:d,출처:'시험'}));
          mk('hp5_o1','WPL 새틀 순서시험',no.id,far); mk('hp5_o2','WPL 새틀 순서시험2',ga[ga.length-1].id,far); mk('hp5_o3','APL 새틀 순서시험',ga[0].id,near);
          const L=OH.BLOCKS.sat.test.links(), w=L.find(x=>x.s.id==='wpl'), order=L.filter(x=>x.sats.length).map(x=>x.s.id), firsts=L.map(x=>(x.ally?'0':'1')+x.near);
          const o={wp:w.pubs.map(g=>g.p.등급==='가맹'?0:1), n:w.pubs.length, order, sorted:firsts.join()===[...firsts].sort().join(), aplBeforeWpl:order.indexOf('apl')<order.indexOf('wpl')};
          for(const t of OH.base.all().filter(t=>/순서시험/.test(t.이름))) OH.base.delTour(t.id); o.gone=!OH.base.all().some(t=>/순서시험/.test(t.이름)); return o}''')
        ok(r['n'] >= 2 and r['wp'] == sorted(r['wp']) and 1 in r['wp'] and r['sorted'] and r['aplBeforeWpl'] and r['gone'], f"새틀 순서(가짜 대회 3개로): 펍 = 가맹 먼저 {r['wp']} · 큰 대회 = 함께하는 대회사 먼저 · 새틀 가까운 순 {r['order']}")
        r = pg.evaluate('''()=>{const base=OH.base.all().find(t=>t.날짜>=OH.TODAY), bad='<img src=x onerror="window.__hp5x=1"> ORCA 새틀';
          OH.base.saveTour(Object.assign({},base,{id:'hp5_x1',이름:bad,보장:bad,기타:bad,날짜:OH.TODAY,출처:'시험'})); const t=OH.base.all().find(x=>x.이름===bad); let img=0;
          for(const tab of ['today','cal','sat','live','pubs']){OH.S.tab=tab;OH.S.pub=(tab==='pubs'?t.펍:null);OH.render();img+=document.querySelectorAll('img[src="x"]').length;}
          const k=OH.BLOCKS.kakao.test.make(t,OH.base.pubById[t.펍]); OH.base.delTour(t.id); OH.S.tab='today';OH.S.pub=null;OH.render();
          return {img, x:window.__hp5x||0, raw:k.includes('<img'), gone:!OH.base.all().some(x=>x.이름===bad)}}''')
        ok(r['img'] == 0 and r['x'] == 0 and r['raw'] and r['gone'], '사장님이 대회 이름에 꺾쇠 글(<img …>)을 넣어도 화면에서 그림·명령으로 바뀌지 않음(글자 그대로 보임)')

        pg.click('[data-tab=pubs]'); pg.evaluate("()=>{OH.store.del('즐겨찾기')}"); pg.reload(); pg.click('[data-tab=pubs]')
        pg.click(B('mine.star') + '[data-id=x3]'); pg.click(B('mine.star') + '[data-id=x21]')
        r = pg.evaluate("()=>({f:OH.BLOCKS.mine.test.favs(),on:document.querySelectorAll('.fav.on').length,tab:OH.S.tab,pub:OH.S.pub})")
        ok(r['f'] == ['x3', 'x21'] and r['on'] == 2 and r['tab'] == 'pubs' and r['pub'] is None, f"별 단추로 즐겨찾기 담기({r['f']}) — 별을 눌러도 펍 한 장이 열리지 않음")
        pg.click(B('mine.only')); r = pg.evaluate("()=>({n:document.querySelectorAll('#list .card').length,over:(%s)()})" % OVER)
        ok(r['n'] == 2 and not r['over'], f"즐겨찾기만 보기 → 카드 {r['n']}장"); pg.screenshot(path=str(out / '5차_2_즐겨찾기만.png'), full_page=True)
        pg.click(B('mine.star') + '[data-id=x21]'); pg.click(B('mine.star') + '[data-id=x3]')
        ok(pg.evaluate("()=>document.querySelectorAll('#list .card').length") == 0 and '아직 즐겨찾기한 펍이 없습니다' in pg.inner_text('#list'), '즐겨찾기가 0곳이면 빈 화면 대신 안내 글'); pg.click(B('mine.only'))
        pg.click(B('mine.star') + '[data-id=x3]'); pg.reload()
        ok(pg.evaluate("()=>OH.BLOCKS.mine.test.favs()") == ['x3'], '즐겨찾기는 이 기기에 저장 — 다시 열어도 남음')
        pg.click('[data-tab=pubs]'); pg.click(B('mine.panel')); t = pg.inner_text('#list')
        ok('준비 중' in t and '알림이 오지 않습니다' in t, "알림 판에 '준비 중'과 '아직 알림이 오지 않습니다'를 그대로 적음(보내는 척 없음)")
        pg.click('[data-form=mine] [data-f=on]'); pg.evaluate("()=>{const e=document.querySelector('[data-form=mine] [data-f=k_마감]'); if(!e.checked) e.click()}")
        r = pg.evaluate("()=>({a:OH.BLOCKS.mine.test.alarm(),over:(%s)()})" % OVER)
        ok(r['a']['on'] is True and r['a']['kinds'].get('마감') is True and not r['over'], '알림 켜고 끄기 값이 저장됨(보내기는 서버가 생긴 뒤)'); pg.screenshot(path=str(out / '5차_3_알림판.png'), full_page=True)
        pg.click('[data-form=mine] [data-f=on]'); pg.click(B('mine.panel'))
        mf = json.loads((here / 'manifest.webmanifest').read_text(encoding='utf-8'))
        ok(mf.get('start_url') and mf.get('display') == 'standalone' and all((here / i['src'].lstrip('/')).exists() for i in mf['icons']) and (here / 'sw.js').exists(), f"폰 홈 화면 준비물: 설정 한 장 · 아이콘 {len(mf['icons'])}개 · 일꾼 파일")
        swt = (here / 'sw.js').read_text(encoding='utf-8')
        js = ''.join(f.read_text(encoding='utf-8') for f in list(here.glob('b_*.js')) + [here / 'index.html'])
        ok('serviceWorker.register' not in js and (here / 'app' / 'app.js').read_text(encoding='utf-8').count('.register("/sw.js"') == 1 and [p.name for p in here.rglob('sw.js')] == ['sw.js'], '일꾼 파일은 하나 · 등록하는 곳은 app/app.js 한 곳')
        ok('x-osb-saved' in swt and 'networkFirst' in swt and '에 저장한 화면입니다' in swt and '|c|' in swt and 'api|' in swt and (here / 'offline.html').exists(), '일정은 새것 먼저 · 끊기면 저장본 + 저장 시각 · /api /c 는 저장 안 함')
        ok(pg.evaluate("()=>{const t=OH.S.tab;OH.S.tab='more';OH.render();const a=document.querySelector('.morelist a[data-app]');const h=a&&a.getAttribute('href');OH.S.tab=t;OH.render();return h}") == 'app/index.html', "더보기에 '앱 설치' 줄")


        if not pg.evaluate("()=>OH.base.all().some(t=>t.출처==='사장님 입력')"):
            go_tab(pg, 'owner')
            if pg.locator('#lg_pub').count(): pg.select_option('#lg_pub', 'x1'); pg.click(B('login.in'))
            pg.click(B('login.sub') + '[data-id=tour]'); pg.click(B('login.new'))
            pg.fill('[data-f="날짜"]', D0); pg.fill('[data-f="시작"]', '19:00'); pg.fill('[data-f="레지마감"]', '21:30')
            pg.fill('[data-f="이름"]', '수요 딥스택 토너먼트'); pg.fill('[data-f="바이인원"]', '50000'); pg.fill('[data-f="덧말"]', '매장이용권 5장'); pg.fill('[data-f="기준엔트리"]', '30')
            pg.fill('[data-f="프라이즈"]', '300만 GTD'); pg.fill('[data-f="시작칩"]', '30000')
            pg.fill('[data-row="0"][data-f="부터"]', '1'); pg.fill('[data-row="0"][data-f="까지"]', '6'); pg.fill('[data-row="0"][data-f="분"]', '20'); pg.click(B('login.rowadd')); pg.fill('[data-row="1"][data-f="분"]', '15')
            pg.fill('[data-f="휴식n"]', '4'); pg.fill('[data-f="휴식분"]', '10'); pg.fill('[data-f="기타"]', '리바인 2회 · 얼리버드 칩 +5,000'); pg.click(B('login.save'))
        r = pg.evaluate('''()=>{const t=OH.base.all().find(t=>t.출처==='사장님 입력'); if(!t) return null; const has=()=>document.getElementById('list').innerText.includes(t.이름);
          const go=(tab,f)=>{OH.S.tab=tab;OH.S.pub=null;f&&f();OH.render();return has()};
          if(!OH.BLOCKS.live.test.st()[t.id]) OH.BLOCKS.live.act('start',{id:t.id});   // 현황판은 사장님이 '시작'을 눌러야 회원에게 보임(거짓 '진행 중' 방지)
          const o={today:go('today')||(e=>{if(!e)return false;e.click();const x=document.getElementById('ttp');return !!x&&x.innerText.includes(t.이름)})(document.querySelector('.tt-c[data-id="'+t.id+'"]'))};   // 폰 표는 시각·매장·참가비만 → 누르면 이름이 나옴
           go('cal',()=>{OH.S.day=OH.S.calAt=t.날짜;OH.S.cal='week'}); let d=document.querySelector('.mw-d[data-d="'+t.날짜+'"]'); if(d&&!d.classList.contains('on')){d.click()} o.cal=has(); o.live=go('live');   // 달력은 날을 누르면 그날 대회가 펼쳐짐
          OH.S.tab='pubs';OH.S.pub=t.펍;OH.render();o.pub=document.getElementById('detail').innerText.includes(t.이름);
          o.text=OH.BLOCKS.kakao.test.make(t,OH.base.pubById[t.펍]); o.name=t.이름; return o}''')
        ok(r and r['today'] and r['cal'] and r['pub'], '사장님이 한 번 넣은 대회가 오늘·달력·펍 한 장에 저절로 나옴'); ok(r and r['live'], "   … '시작'을 누르면 회원 현황판에도 나옴")
        tx = r['text']
        ok(all(x in tx for x in [f"[건대 러너펍] {int(D0[5:7])}/{int(D0[8:])}({'월화수목금토일'[__import__('datetime').date.fromisoformat(D0).weekday()]}) 수요 딥스택 토너먼트", '시작 19:00', '레지 마감 21:30', '시작 칩 30,000', '기준 엔트리 30명', '리바인 2회', '아차산로30길 18', '19세 이상']) and '5만 원' not in tx and '300만' not in tx, '카톡 글: 매장 금액(참가비·보장)은 빼고 넣은 값(시간·칩·구조·기타·주소)이 빠짐없이 들어감')
        ok('undefined' not in tx and 'null' not in tx and 'NaN' not in tx, '카톡 글: 빈 값이 글자로 새지 않음')
        r2 = pg.evaluate("()=>OH.BLOCKS.kakao.test.make({날짜:'2026-12-24',이름:'목요 토너'},OH.base.pubById['x32'])")
        ok(r2.split('\n') == ['[노원 하이잭] 12/24(목) 목요 토너', '※ 19세 이상'], '카톡 글: 값이 없는 줄은 지어내지 않고 뺌')
        pg.evaluate("()=>{OH.S.tab='owner';OH.S.pub=null;OH.render()}")
        if pg.locator('#lg_pub').count(): pg.select_option('#lg_pub', 'x1'); pg.click(B('login.in'))
        pg.click(B('login.sub') + '[data-id=kakao]'); pg.fill('#kk_text', pg.input_value('#kk_text') + '\n오늘도 좋은 판 되세요'); pg.click(B('kakao.copy')); pg.wait_for_timeout(300)
        r = pg.evaluate("()=>({last:OH.BLOCKS.kakao.test.last(),said:document.getElementById('kk_said').textContent,val:document.getElementById('kk_text').value,over:(%s)()})" % OVER)
        ok(r['last'] and r['last'].endswith('오늘도 좋은 판 되세요') and r['val'] == r['last'] and r['said'] and not r['over'], f"카톡 글: 고쳐 쓴 글 그대로 복사 단추 → 안내 한 줄({r['said'][:14]}…)"); pg.screenshot(path=str(out / '5차_4_카톡글.png'), full_page=True)
        ok('직접 붙여 넣어' in pg.inner_text('#list') and '저절로 보내지 않습니다' in pg.inner_text('#list'), '카톡 글: 저절로 보내지 않는다고 적혀 있음')
        r = pg.evaluate('''()=>{const t=OH.base.all().find(t=>t.출처==='사장님 입력'); const c=Object.assign({},t,{id:'hp5_sat_test',이름:'ORCA 새틀라이트 5T GTD',날짜:OH.TODAY}); OH.base.saveTour(c);
          const s=OH.base.all().find(x=>x.이름===c.이름&&x.펍===t.펍), L=OH.BLOCKS.sat.test.links().find(x=>x.s.id==='orca'); const hit=L.pubs.some(g=>g.p.id===t.펍); OH.base.delTour(s.id); return {hit, gone:!OH.base.all().some(x=>x.id===s.id)}}''')
        ok(r['hit'] and r['gone'], '사장님이 넣은 대회 이름이 ○○ 새틀이면 큰 대회 한 장에도 저절로 이어짐')

    if want(4):
        print('⑧ 5차: 검색 문 — 글 페이지 뽑기')
        cp = subprocess.run([sys.executable, str(here / '없는대본.py')], capture_output=True, text=True, encoding='utf-8', env=dict(__import__('os').environ, PYTHONIOENCODING='utf-8'))
        G = here / '글페이지'; rec = json.loads((G / '_뽑은기록.txt').read_text(encoding='utf-8')) if cp.returncode == 0 else {}
        ok(cp.returncode == 0 and rec.get('쪽수', 0) > 50, f"글 페이지 뽑기 프로그램이 돎 → {rec.get('쪽수')}쪽(검색에 올림 {rec.get('검색에_올림')})" + ('' if cp.returncode == 0 else ' ← ' + cp.stderr[-200:]))
        files = [f for f in G.rglob('*.html')]
        LD = re.compile(r'<script type="application/ld\+json">(.*?)</script>', re.S); bad = []; ev = 0; scripts = 0
        BADW = re.compile(rec.get('금지어') or '룰렛|배당|카지노', re.I); CAN = re.compile(r'<link rel="canonical" href="([^"]+)"')
        for f in files:
            s = f.read_text(encoding='utf-8'); scripts += len(re.findall(r'<script(?! type="application/ld\+json")(?! src="[^"]*복사\.js" defer)', s))
            if not (re.search(r'<title>[^<]{5,}</title>', s) and re.search(r'<meta name="description" content="[^"]{10,}"', s) and 'rel="canonical"' in s and re.search(r'<h1>[^<]+</h1>', s) and '1336' in s and 'class="lead"' in s): bad.append(f.name + ':뼈대')
            for m in LD.findall(s):
                try:
                    j = json.loads(m); ev += j.get('@type') == 'Event'
                    if 'offers' in j or 'price' in m: bad.append(f.name + ':값 표시')
                    if j.get('@type') == 'Event' and j['name'] not in html_un(s): bad.append(f.name + ':표시에만 있는 글')
                    if j.get('@type') == 'Event' and not (j.get('location') or {}).get('address'): bad.append(f.name + ':대회 표시에 주소 없음')
                    if j.get('@type') == 'Event' and not j.get('startDate'): bad.append(f.name + ':대회 표시에 날짜 없음')
                    if 'geo' in j: bad.append(f.name + ':화면에 없는 좌표')
                except Exception as e: bad.append(f.name + ':표시 깨짐')
            if BADW.search(s) or re.search(r'undefined|None<|>None|걸어서', s): bad.append(f.name + ':금지어·빈 값')
            cm = CAN.search(s); relp = f.relative_to(G).as_posix()
            want_u = unquote(rec.get('주소', '?')) + ('' if relp == 'index.html' else relp[:-len('index.html')] if relp.endswith('/index.html') else relp[:-len('.html')])
            if not cm or unquote(cm.group(1)) != want_u: bad.append(f.name + ':대표 주소가 제자리 아님')
            if re.search(r'<img|<picture|background-image', re.sub(r'<img src="[./]*app/icons/icon-96\.png"[^>]*>|<img class="pic" src="[./]*front/[^"]+"[^>]*>', '', s)): bad.append(f.name + ':그림')
        ok(len(files) == rec.get('쪽수') and not bad, f"글 페이지 {len(files)}쪽 전부: 제목·설명·대표 주소·답 한 문장·19세 줄 있음 · 구조화 표시 읽힘(대회 {ev}개) · 값(참가비) 표시 없음 · 그림 없음" + (f' ← {bad[:5]}' if bad else ''))
        ok(scripts == 0, f'글 페이지에 자바스크립트 0줄(글이 HTML 에 그대로) — 센 것 {scripts}')
        sm = [n.firstChild.data for n in xml.dom.minidom.parse(str(G / 'sitemap.xml')).getElementsByTagName('loc')]
        ok(all('/글페이지/' in unquote(u) for u in sm), '사이트 지도·대표 주소가 글 페이지가 실제로 놓이는 자리(…/글페이지/…)를 가리킴')
        smp = [unquote(u).split('/글페이지/', 1)[1] for u in sm]; thin = rec.get('검색에_안올림', [])
        ok(len(smp) == rec.get('검색에_올림') and not (set(smp) & {t if t != 'index.html' else '' for t in [x[:-len('index.html')] if x.endswith('index.html') else x[:-len('.html')] if x.endswith('.html') else x for x in thin]}) and all((G / (x + 'index.html' if x == '' or x.endswith('/') else x if '.' in x.rsplit('/', 1)[-1] else x + '.html')).exists() for x in smp), f'사이트 지도 {len(smp)}줄 = 진짜 있는 쪽만 · 알맹이 없는 쪽 {len(thin)}개는 빠짐')
        ok(all('noindex' in (G / x).read_text(encoding='utf-8') for x in thin) and 'noindex' not in (G / 'index.html').read_text(encoding='utf-8'), "알맹이 없는 쪽에는 '검색에 안 올림' 표시, 보통 쪽에는 없음")
        links_bad = []
        for f in files:
            for h in re.findall(r'href="([^"#]+)"', f.read_text(encoding='utf-8')):
                if h.startswith(('http', 'mailto:', 'webcal:')): continue
                if not (f.parent / unquote(h.split('?')[0])).resolve().exists(): links_bad.append(f.name + '→' + h)
        ok(not links_bad, f'글 페이지 안 링크가 전부 진짜 있는 곳으로 감' + (f' ← {links_bad[:4]}' if links_bad else ''))
        orca = (G / '큰대회' / 'orca.html').read_text(encoding='utf-8'); apl = (G / '큰대회' / 'apl.html').read_text(encoding='utf-8')
        ok('홍대 아이란도' in orca and '공식 페이지가 아닙니다' in orca and '제휴 펍 대회' in orca and '제휴 펍의 새틀만' in orca and '세종대학교' in apl and (('noindex' in apl) == ('APL 새틀 여는 펍' not in apl)), '큰 대회 쪽: 글자만 · 새틀 여는 펍 · 공식 아님 한 줄 · 오늘 가맹 펍 대회로 이어짐 · 모르는 값은 미정(자료 없는 큰 대회는 검색에 안 올림)')
        c5 = b.new_context(viewport={'width': 390, 'height': 844}, java_script_enabled=False); p5 = c5.new_page()
        for name, rel_ in [('첫장', 'index.html'), ('큰대회', '큰대회/orca.html'), ('펍', '펍/홍대-아이란도.html'), ('지역', '지역/홍대-신촌-상암.html'), ('일정', '일정/' + sorted((here / '글페이지' / '일정').glob('20*.html'))[0].name)]:
            p5.goto((G / rel_).as_uri()); p5.screenshot(path=str(out / f'5차_글_{name}.png'), full_page=True)
            txt = p5.inner_text('main')
            ok(len(txt) > 120 and p5.locator('h1').count() == 1, f'   자바스크립트를 꺼도 글이 보임: {name}({len(txt)}자)')
        d = [x for x in files if x.parent.name == '대회'][0]; p5.goto(d.as_uri()); p5.screenshot(path=str(out / '5차_글_대회.png'), full_page=True)
        c6 = b.new_context(viewport={'width': 390, 'height': 844}); p6 = c6.new_page(); wide = []
        for f in files:
            p6.goto(f.as_uri())
            if p6.evaluate('()=>document.documentElement.scrollWidth>innerWidth'): wide.append(f.name)
        ok(not wide, f'글 페이지 {len(files)}쪽 모두 폰 세로(390)에서 가로 넘침 없음' + (f' ← {wide[:4]}' if wide else ''))
        watch(p6); p6.goto((here / 'index.html').as_uri() + PIN + '&pub=x3')
        r = p6.evaluate("()=>({tab:OH.S.tab,pub:OH.S.pub,link:[...document.querySelectorAll('#detail a')].some(a=>decodeURI(a.getAttribute('href')).includes('글페이지/펍/')),has:OH.BLOCKS.seo.test.has()})")
        ok(r['tab'] == 'pubs' and r['pub'] == 'x3' and r['link'] and r['has'], "글 페이지의 '앱에서 보기' 주소(?pub=)로 그 펍 한 장이 바로 열리고, 펍 한 장에 글 페이지 링크가 있음")
        p6.goto((here / 'index.html').as_uri() + PIN + '&pub=zz&tab=nope'); ok(p6.evaluate("()=>OH.S.tab==='today'&&OH.S.pub===null&&!OH.errs.length"), '   없는 펍·메뉴 주소로 와도 첫 화면이 뜸')
        p6.goto((here / 'index.html').as_uri() + PIN + '&tab=sat'); ok(p6.evaluate("()=>OH.S.tab==='sat'"), '   ?tab=sat 으로 새틀 화면이 바로 열림')
        for w, h, nm in [(390, 844, '폰세로'), (1100, 800, '넓음'), (1600, 900, '1600')]:
            p6.set_viewport_size({'width': w, 'height': h})
            for tab, sel in [('sat', None), ('pubs', None)]:
                p6.evaluate("(t)=>{OH.S.tab=t;OH.S.pub=null;OH.render()}", tab); p6.wait_for_timeout(150)
                o = p6.evaluate(OVER); ok(not o, f'   {nm} {tab} 화면 가로 넘침 없음' + (f' ← {o}' if o else '')); p6.screenshot(path=str(out / f'5차_눈_{nm}_{tab}.png'))
            p6.evaluate("()=>{OH.S.tab='pubs';OH.S.pub='x3';OH.render()}"); p6.wait_for_timeout(150); o = p6.evaluate(OVER); ok(not o, f'   {nm} 펍 한 장(새틀 줄·별) 가로 넘침 없음'); p6.screenshot(path=str(out / f'5차_눈_{nm}_펍한장.png'))

        guest = (here / 'index.html').as_uri() + '?today=' + D0
        for w, h in [(320, 568), (375, 667), (412, 800)]:
            c9 = b.new_context(viewport={'width': w, 'height': h}); p9 = c9.new_page(); watch(p9); p9.goto(guest)
            r = p9.evaluate('''()=>{const top=document.getElementById('nav').getBoundingClientRect().top;
              return {rc:(e=>e?Math.round(e.getBoundingClientRect().bottom):0)(document.querySelector('#rc')), top_:Math.round(top), h1:Math.round(document.querySelector('.thead h1').getBoundingClientRect().bottom), vis:[...document.querySelectorAll('#list .tt-c')].filter(e=>e.getBoundingClientRect().bottom<=top).length,
                nav:document.querySelectorAll('#nav button').length, top:!!document.getElementById('top'), swp:document.getElementById('swp').innerHTML.length}}''')
            o = p9.evaluate(OVER)
            print('     추천 포스터 바닥', r['rc'], '· 오늘 제목 바닥', r['h1'], '· 메뉴 꼭대기', r['top_'])
            ok(r['vis'] >= 1 and r['nav'] == 6 and not r['top'] and not r['swp'] and not o, f"손님 {w}x{h}: 스크롤 없이 오늘 대회 {r['vis']}줄 · 메뉴 {r['nav']}개 · 시제품 띠·스위치 없음 · 가로 넘침 없음")
            c9.close()
        c9 = b.new_context(viewport={'width': 375, 'height': 667}); p9 = c9.new_page(); watch(p9); p9.goto(guest)

        want = p9.evaluate("()=>OH.D.대회사일정.map(h=>[h.이름,h.일정.filter(r=>r.날짜===OH.D.기준).length]).filter(x=>x[1])")
        got = p9.evaluate("()=>[...document.querySelectorAll('#list .hhead')].map(e=>e.dataset.horg)")
        ok(got == [x[0] for x in want] and p9.locator('.hrow').count() == 0, f'오늘 화면 대회사 묶음 = 그날 줄이 있는 곳만, 처음엔 접힘 {got}')
        if want:
            p9.click('#list .hhead >> nth=0'); ok(p9.locator('.hrow').count() == want[0][1] and not p9.evaluate(OVER), f'   누르면 그날 {want[0][1]}줄이 펼쳐짐')
        past = p9.evaluate("""()=>{OH.S.tab='cal';OH.render();document.querySelector(`.mo-d[data-d="${OH.BLOCKS.month?new Date(Date.parse(OH.D.기준)-864e5).toISOString().slice(0,10):''}"]`).click();const a=document.querySelectorAll('.hhead').length;OH.BLOCKS.month.act('move',{n:'1'});OH.render();const has=d=>OH.D.대회사일정.some(h=>h.일정.some(r=>r.날짜===d)),e=[...document.querySelectorAll('.mo-d[data-d^="2027-01"]')].find(x=>!has(x.dataset.d));e.click();return [a,document.querySelectorAll('.hhead').length]}""")
        ok(past == [0, 0], f'   지난 날·아직 안 연 날에는 묶음 없음 {past}')
        p9.goto(guest); p9.click('#nav button >> nth=5')
        links = p9.locator('#list a[data-old]').evaluate_all("a=>a.map(x=>x.getAttribute('href'))"); own = [u for u in links if not u.startswith('/')]; links = [u for u in links if u.startswith('/')]
        miss = [u for u in links if not __import__('os').path.exists('연습묶음에없음' + u + 'index.html')]
        miss += [u for u in own if not (here / u).is_file()]
        ok('/privacy/' in links and len(links) >= 6 and not miss, f'더보기 아래 옛 홈페이지 갈래 {len(links)}줄, 공개본에 다 있음 {miss}')

        c8 = b.new_context(viewport={'width': 375, 'height': 667}); p8 = c8.new_page(); watch(p8)
        p8.clock.set_fixed_time('2026-12-25T00:30:00+09:00')
        p8.add_init_script("let d;Object.defineProperty(window,'OH_DATA',{configurable:true,get:()=>d,set:v=>{v.기준='2026-12-25';v.대회=v.대회.filter(t=>t.날짜!=='2026-12-24');d=v}})")
        p8.goto((here / 'index.html').as_uri())
        r = p8.evaluate("()=>({day:OH.TODAY,n:document.querySelectorAll('#list .tt-c').length,h:document.querySelector('.thead h1').textContent,t:document.getElementById('list').innerText})")
        ok(r['day'] == '2026-12-25' and r['n'] > 0 and '이미 시작' not in r['t'] and '지난 일정' not in r['t'], f"새벽 0시 30분에 새 자료만 있으면 자료 날짜를 보여 줌({r['day']} · {r['h']})"); c8.close()
        p9.goto(guest)
        n = p9.evaluate("()=>[...document.querySelector('[data-flt=fr]').options].slice(2).reduce((a,o)=>a+ +o.textContent.split(' ').pop(),0)")
        total = p9.locator('#list .tt-c').count()
        ok(n == total and total > 0, f'   지역별 개수 합 {n} = 전체 {total}')
        p9.click(B('month.list')); p9.click('#list .ohead >> nth=0'); bt = p9.locator('.obody .obtn > *').all_inner_texts()
        ok(('카카오맵 길찾기' in bt or '네이버지도' in bt) and '폰 달력에 담기' in bt, f'   대회 줄을 누르면 길찾기·폰 달력에 담기가 나옴 {bt}')
        seen = ''
        for tab in ['today', 'cal', 'over', 'pubs', 'bank', 'more', 'live', 'board', 'sat', 'quiz', 'easy', 'owner']:
            p9.goto(guest + '&tab=' + tab); seen += p9.inner_text('body')
            want = 'today' if tab in ('board', 'owner') else tab
            ok(p9.evaluate('()=>OH.S.tab') == want and not p9.evaluate(OVER), f'   손님 옛 주소 ?tab={tab} → {want} 화면이 열림')
        bad = [k for k in ['시제품', '스위치', '가짜', '임시안', '실제 판', '룰렛', '배당', '카지노', '광고주 자리', 'GTD 자리'] if k in seen]
        ok(not bad and p9.locator('.emp').count() == 0, f'   손님 화면에 시험 글·빈자리 글 없음 {bad}')
        p9.goto(guest + '&tab=today'); p9.click('[data-b="quick.toggle"]'); q = p9.inner_text('#oq_panel')
        ok(all(k in q for k in ['오늘', '달력', '오버레이', '펍', '현황판', '내 기록', '퀴즈', '새틀']) and '사장님' not in q.replace('사장님 간편 시작', '').replace('우리 매장 신청', '') and '게시판' not in q, '   ⚡ 판에 손님 메뉴가 다 있고 게시판·사장님은 없음')
        c9.close()

        print('⑫ 새 화면')
        def at(when, tab, w=390, h=844):
            c = b.new_context(viewport={'width': w, 'height': h}); q = c.new_page(); watch(q); q.clock.set_fixed_time(when)
            q.goto((here / 'index.html').as_uri() + '?tab=' + tab); q.wait_for_timeout(200); return c, q
        c, q = at('2026-12-23T22:35:00+09:00', 'over'); n = q.locator('[data-ovc]').count(); t = q.inner_text('#list'); q.screenshot(path=str(out / '새_오버레이_2235.png'), full_page=True)
        ok(n >= 3 and t.count('현황판 기준') == n and not q.evaluate(OVER), f'오버레이 12/23 22:35: 판 {n}개, 모두 자료 시각이 적힘'); c.close()
        c, q = at('2026-12-24T03:00:00+09:00', 'over'); n = q.locator('[data-ovc]').count(); t = q.inner_text('#list'); q.screenshot(path=str(out / '새_오버레이_다음날.png'), full_page=True)
        ok(n == 0 and '지금은 새로 온 현황판이 없습니다' in t, f'오버레이 12/24 03:00: 마감 지난 판 {n}개 → 지금 값처럼 안 보임'); c.close()
        c9 = b.new_context(viewport={'width': 375, 'height': 667}); p9 = c9.new_page(); watch(p9); p9.goto(guest)
        p9.click('#list .tt-c >> nth=0'); p9.wait_for_timeout(450); r = p9.evaluate("()=>{const e=document.getElementById('ttp').getBoundingClientRect();return {pin:document.getElementById('ttp').className,t:document.getElementById('ttp').innerText,in:e.left>=0&&e.right<=innerWidth&&e.top>=0&&e.bottom<=innerHeight+1}}")
        ok('pin' in r['pin'] and r['in'] and '매장 보기' in r['t'], '오늘 표: 누르면 포스터 칸이 화면 안에 뜨고 매장 보기가 있음'); p9.screenshot(path=str(out / '새_오늘_포스터칸.png')); p9.click(B('month.pub')); ok(p9.evaluate("()=>OH.S.tab==='pubs'||!!OH.S.pub") and p9.locator('#detail').inner_text() != '', '   매장 보기 → 그 펍 한 장이 열림')
        p9.goto(guest + '&tab=easy'); p9.click(B('easy.go')); p9.click(B('easy.ans') + ' >> nth=0'); p9.click(B('easy.go')); p9.click(B('easy.go')); t = p9.inner_text('#list')
        ok('연습해 보는 화면' in t and '눌러도 등록되지 않으니' in t and '대회 중에는 사람 수만' in t and not p9.evaluate(OVER), '사장님 간편 시작: 4단계가 눌러서 끝까지 감 · 연습 화면이고 등록되지 않는다고 적혀 있음')
        br = p9.evaluate("()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth&&!/^http/.test(i.getAttribute('src'))).map(i=>i.getAttribute('src'))"); ok(not br, f'   우리 폴더 그림이 안 깨짐 {br}')
        c9.close()

        print('⑬ 사장님 리모컨')
        cd = b.new_context(viewport={'width': 390, 'height': 844}); pd = cd.new_page(); watch(pd); pd.clock.set_fixed_time(D0 + 'T21:30:00+09:00')
        pd.goto((here / 'index.html').as_uri() + '?dev=1'); go_tab(pd, 'owner'); pd.select_option('#lg_pub', 'x1'); pd.click(B('login.in'))
        pd.click(B('login.sub') + '[data-id=tour]'); pd.click(B('login.new'))
        for f_, v_ in [('날짜', D0), ('시작', '19:00'), ('레지마감', '21:30'), ('이름', '리모컨 시험 대회'), ('바이인원', '50000')]: pd.fill(f'[data-f="{f_}"]', v_)
        pd.fill('[data-row="0"][data-f="부터"]', '1'); pd.fill('[data-row="0"][data-f="까지"]', '12'); pd.fill('[data-row="0"][data-f="분"]', '20'); pd.click(B('login.save'))
        tid = pd.evaluate("()=>OH.base.all().find(t=>t.이름==='리모컨 시험 대회').id")
        pd.click(B('login.sub') + '[data-id=desk]')
        if pd.locator(B('desk.sel')).count(): pd.click(B('desk.sel') + f'[data-id="{tid}"]')
        add = lambda k, n: pd.click(B('desk.add') + f'[data-k="{k}"][data-n="{n}"]')
        cnt = lambda: pd.evaluate("(id)=>{const T=OH.BLOCKS.desk.test,c=T.count(T.st(id));return [c.바,c.리,c.엔]}", tid)
        scr = lambda: [pd.locator('#dk .dk-n > b').nth(0).inner_text(), pd.locator('#dk .dk-n > b').nth(1).inner_text(), pd.locator('#dk .dk-sum b').nth(0).inner_text()]
        ok(pd.locator(B('desk.add') + '[data-n="-1"]:disabled').count() == 2 and scr() == ['0', '0', '0'], "리모컨: 처음엔 0 · 빼기 단추는 못 누름")
        face = pd.inner_text('#dk .dk-top'); ok('8레벨' in face and '10:00' in face, f"   19:00 시작 대회를 21:30 에 보면 8레벨 · 남은 10:00(20분 레벨, 휴식 없음 → 150분 지남)")
        for _ in range(3): add('바', 1)
        add('리', 1); add('리', 1)
        ok('레지 마감이 지난 뒤' in pd.inner_text('#dk'), '   레지 마감 뒤에 넣으면 한 번 알려 줌')
        nb = [pd.locator('#dk .dk-slot [data-b="desk.undo"]').inner_text(), pd.locator('#dk .dk-slot [data-b="desk.keep"]').inner_text()]
        ok(nb == ['되돌리기', '그대로 두기'], f"   레지 마감 뒤 알림에 단추 둘 {nb}")
        pd.click('#dk [data-b="desk.keep"]'); ok(pd.locator('#dk [data-b="desk.keep"]').count() == 0 and cnt() == [3, 2, 5], f"   '그대로 두기' = 알림만 닫고 숫자는 그대로 {cnt()}")
        ok(cnt() == [3, 2, 5] and scr() == ['3', '2', '5'], f"   바인 +1 세 번 · 리엔트리 +1 두 번 → 바인·리·엔트리 {scr()}")
        add('바', -1); ok(cnt() == [2, 2, 4] and scr() == ['2', '2', '4'], f"   바인 −1 → {scr()}")
        last = '#dk ' + B('desk.undo'); pd.click(last); ok(cnt() == [3, 2, 5] and scr() == ['3', '2', '5'], f"   방금 것 되돌리기(−1 취소) → {scr()}")
        pd.click(last); ok(cnt() == [3, 1, 4] and scr() == ['3', '1', '4'], f"   한 번 더 되돌리기(리엔트리 +1 취소) → {scr()}")
        pd.screenshot(path=str(out / '새_리모컨.png'), full_page=True); ok(not pd.evaluate(OVER), '   리모컨 화면 가로 넘침 없음')
        pd.reload(); ok(cnt() == [3, 1, 4], f'   다시 열어도 숫자가 남음 {cnt()}')
        pg2 = cd.new_page(); watch(pg2); pg2.clock.set_fixed_time(D0 + 'T21:30:00+09:00'); pg2.goto((here / 'index.html').as_uri() + '?dev=1&tab=today')
        chip = lambda: ' | '.join(pg2.locator(f'#list [data-dkm="{tid}"]').all_text_contents()).replace('\xa0', ' ')
        c1 = chip(); ok('엔트리 4' in c1, f"   손님 '오늘' 표에 엔트리가 따라 나옴({c1})")
        go_tab(pd, 'owner'); pd.click(B('login.sub') + '[data-id=desk]')
        if pd.locator(B('desk.sel')).count(): pd.click(B('desk.sel') + f'[data-id="{tid}"]')
        add('바', 1); pg2.wait_for_timeout(500); c2_ = chip(); ok('엔트리 5' in c2_, f"   사장님이 더 누르면 열어 둔 손님 화면 숫자도 바뀜({c2_})")
        cd.close()

        mk = (here.parent / '없는폴더' / '없는대본.py').read_text(encoding='utf-8')
        DEVMARK = eval(re.search(r'(?m)^DEVMARK = (re\.compile\(.*\))$', mk).group(1), {'re': re})
        pub = DEVMARK.sub('', (here / 'index.html').read_text(encoding='utf-8'))
        left = DEVMARK.sub('', (here / 'b_desk.js').read_text(encoding='utf-8')).strip()
        left += DEVMARK.sub('', (here / 'b_desknet.js').read_text(encoding='utf-8')).strip()
        ok('b_desk' not in pub and "key: 'desk'" not in pub and "key: 'desknet'" not in pub and not left, f"공개본: 첫 쪽이 b_desk·b_desknet 을 안 부르고 파일 내용도 통째로 빠짐(남은 글자 {len(left)})")
        ok('os.remove(os.path.join(b, n))' in mk and 'DEVMARK.sub' in mk, '   올릴것 만들기가 빈 껍데기 파일을 내보내지 않는 줄이 그대로 있음')
        c9 = b.new_context(viewport={'width': 375, 'height': 667}); p9 = c9.new_page(); watch(p9); p9.goto(guest + '&tab=today')
        ok(p9.evaluate("()=>!OH.BLOCKS.desk&&!OH.BLOCKS.desknet&&!document.querySelector('[data-dkm]')"), '   손님 주소(?dev=1 없음)에서는 리모컨이 아예 안 켜짐'); c9.close()

        print('⑭ 더 보기·퀴즈 주소·가계부 고르기')
        cm = b.new_context(viewport={'width': 390, 'height': 844}); pm = cm.new_page(); watch(pm); pm.goto(url)
        pm.evaluate('''()=>{const base=OH.base.all().find(t=>t.날짜>=OH.TODAY);for(let i=0;i<200;i++)OH.base.saveTour(Object.assign({},base,{id:'more_'+i,이름:'더보기 시험 '+i,날짜:OH.TODAY,시작:'23:00',출처:'시험'}));OH.S.tab='today';OH.S.pub=null;OH.render()}''')
        btn_ = pm.locator('#list #tt [data-more]').last
        n0 = pm.locator('#list .tt-c').count(); lab = btn_.inner_text(); rest = int(re.search(r'(\d+)개 더 보기', lab).group(1)); btn_.click()
        n1 = pm.locator('#list .tt-c').count()
        ok(rest > 0 and n1 == n0 + min(60, rest), f"대회가 200개 넘게 몰리면 '{lab}' → 누르면 {n0} → {n1}개"); cm.close()
        cm = b.new_context(viewport={'width': 390, 'height': 844}); pm = cm.new_page(); watch(pm); pm.goto(url + '#q=103')
        pm.evaluate("async()=>{await OH.need('quiz_data.js')}"); pm.wait_for_function("()=>OH.BLOCKS.quiz.test"); pm.wait_for_timeout(300)
        r = pm.evaluate("()=>{const q=window.OHQUIZ.문제.find(q=>q.n===103),T=OH.BLOCKS.quiz.test;return {tab:OH.S.tab,v:T.st.v,n:T.st.n,t:q&&q.제목,shown:!!q&&document.getElementById('list').innerText.includes(q.제목)}}")
        ok(r['tab'] == 'quiz' and r['v'] == 'one' and r['n'] == 103 and r['shown'], f"퀴즈 공유 주소 #q=103 → 그 문제가 바로 열림({r['n']} · {r['t']})"); cm.close()
        cm = b.new_context(viewport={'width': 390, 'height': 844}); pm = cm.new_page(); watch(pm); pm.goto(url + '&tab=bank')
        pm.click('#list [data-b="bank.add"] >> nth=0'); sel_ = '#list select[data-f="고르기"]'
        tid_ = pm.locator(sel_ + ' option').nth(1).get_attribute('value'); pm.select_option(sel_, tid_)
        pm.click('#list [data-b="bank.more"]'); pm.evaluate('()=>OH.render()')
        got_ = pm.input_value(sel_)
        ok(bool(tid_) and got_ == tid_, f"가계부 '이날 대회에서 고르기': 고른 것이 다시 그려도 남음({got_})"); cm.close()
    b.close()
print('오류', len(errs), errs[:5])
print('결과:', '전부 통과' if not fails and not errs else f'❌ {len(fails)}개 실패 · 오류 {len(errs)}', fails)
print(f"{'전부' if not PART else f'토막 {PART}'}: 검사 {COUNT[0]}개 · 통과 {COUNT[0] - len(fails)} · 실패 {len(fails)} · {time.time() - T0:.0f}초")
sys.exit(1 if fails or errs else 0)


import pathlib, re, sys
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).parent; out = here / '찍은것'; out.mkdir(exist_ok=True)
url = (here / 'index.html').as_uri() + '?today=2026-12-23'
fails, errs = [], []
def ok(c, w):
    if not c: fails.append(w)
    print(('  ✅ ' if c else '  ❌ ') + w)
OVER = "()=>{const a=[];if(document.documentElement.scrollWidth>innerWidth)a.push('쪽');for(const id of ['list','detail','nav']){const e=document.getElementById(id);if(e&&e.offsetParent&&e.scrollWidth>e.clientWidth+1)a.push(id)}return a}"

NOW = "()=>{const m=Math.max(...Object.values(OH_BOARDPIC.사진).map(x=>x.때))*1000+600000;OH.BLOCKS.boardpic.test.setNow(m);OH.render();return m}"
OWN = """()=>{const v=Object.entries(OH_BOARDPIC.사진).sort((a,b)=>b[1].때-a[1].때)[0][0];
  OH.base.saveTour({id:'시험1',펍:v,날짜:OH.TODAY,시작:'19:00',이름:'시험 대회',출처:'사장님 입력',구조:[{부터:1,까지:12,분:20}]});OH.BLOCKS.live.act('start',{id:'시험1'});OH.render();return v}"""
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge')
    def page(w, h, block=None):
        cx = b.new_context(viewport={'width': w, 'height': h}); pg = cx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') and 'ERR_F' not in m.text else None)
        if block: pg.route(re.compile(block), lambda r: r.abort())
        pg.goto(url); pg.wait_for_timeout(500); return pg
    for n, (w, h) in {'1_폰세로': (390, 844), '2_폴드펼침': (707, 823), '3_넓음': (1100, 800), '4_폰가로': (844, 390)}.items():
        pg = page(w, h); pg.evaluate(NOW); pg.click('[data-tab=live]'); pg.wait_for_timeout(300); o = pg.evaluate(OVER)
        pg.screenshot(path=str(out / f'{n}_30_현황판사진.png'))
        pid = pg.locator('.bp-pic').first.get_attribute('data-id')
        pg.locator('.bp-pic').first.click(); pg.wait_for_timeout(200); big = pg.evaluate("()=>{const i=document.querySelector('#bp_view img');return i.naturalWidth}")
        pg.screenshot(path=str(out / f'{n}_31_크게.png')); pg.keyboard.press('Escape')
        pg.click('[data-tab=pubs]'); pg.click(f'button[data-pub={pid}]'); pg.wait_for_timeout(300); o += pg.evaluate(OVER)
        pg.locator('#detail .bp-pic').scroll_into_view_if_needed(); pg.screenshot(path=str(out / f'{n}_32_펍한장.png'))
        ok(not o and big == 1280 and pg.locator('#bp_view').count() == 0, f'{n} 가로 넘침 없음 · 크게 보기 {big}폭 · 닫힘')
    pg = page(390, 844); now = pg.evaluate(NOW); pg.click('[data-tab=live]')
    r = pg.evaluate("""m=>{const t=OH.BLOCKS.boardpic.test,P=OH_BOARDPIC.사진,L=Object.keys(P).map(t.info);
      return {n:L.length,bad:L.filter(i=>i.old!==(m-i.ms>7200000)).length,dom:document.querySelectorAll('.bp-pic').length,old:document.querySelectorAll('.bp-pic.old').length,want:L.filter(i=>i.old).length}}""", now)
    ok(r['bad'] == 0 and r['dom'] == r['n'] and r['old'] == r['want'], f"사진 {r['n']}곳 모두 보임 · 2시간 넘은 {r['old']}곳만 흐림")
    r = pg.evaluate("m=>{const t=OH.BLOCKS.boardpic.test;t.setNow(m+86400000);t.paint();const a=[document.querySelectorAll('.bp-pic').length,document.querySelectorAll('.bp-pic:not(.old)').length];t.setNow(m+2*86400000);t.paint();const z=document.querySelectorAll('.bp-pic').length;t.setNow(m);t.paint();return [...a,z]}", now)
    ok(r[0] > 0 and r[1] == 0 and r[2] == 0, f'다음 날 = {r[0]}곳 전부 흐림 · 이틀 뒤 = 안 보임')
    pg.evaluate("()=>{const e=document.createElement('input');e.id='쓰던글';e.value='쓰는 중';document.getElementById('list').prepend(e);const k=Object.keys(OH_BOARDPIC.사진)[0];delete OH_BOARDPIC.사진[k];OH.BLOCKS.boardpic.test.paint()}")
    less = pg.locator('.bp-pic').count(); pg.evaluate("()=>OH.BLOCKS.boardpic.test.load()"); pg.wait_for_timeout(500)
    ok(pg.locator('.bp-pic').count() == less + 1 and pg.input_value('#쓰던글') == '쓰는 중', '재료를 다시 읽으면 사진 칸만 저절로 바뀜(쓰던 글 그대로)')
    v = pg.evaluate(OWN)
    ok(pg.locator(f'.bp-pic[data-id={v}]').count() == 0 and pg.locator('.lvbox').count() == 1, '사장님 현황판이 돌면 그것이 먼저, 그 펍 사진은 빠짐')
    pg.evaluate("()=>{OH.BLOCKS.live.act('end',{id:'시험1'});OH.render()}"); ok(pg.locator(f'.bp-pic[data-id={v}]').count() == 1, '끝내면 사진이 돌아옴')
    r = pg.evaluate("()=>{const M=k=>OH.MODULES.find(m=>m.key===k),q=()=>document.querySelectorAll('.bp-pic').length,t=OH.BLOCKS.boardpic.test;M('live').on=false;OH.render();const a=[q(),!!document.querySelector('[data-tab=live]')];M('live').on=true;M('boardpic').on=false;OH.render();const z=[q(),t.timer()];M('boardpic').on=true;OH.render();return [a,z,q()]}")
    ok(r[0][0] > 0 and r[0][1] and r[1] == [0, False] and r[2] > 0, '현황판 블록을 꺼도 사진 메뉴는 남음 · 사진 블록을 끄면 사진만 사라지고 뒤 일도 멈춤')
    pg = page(390, 844, 'data_boardpic'); pg.click('[data-tab=live]'); ok(pg.locator('.bp-pic').count() == 0 and '지금 들어온 현황판 사진이 없습니다' in pg.inner_text('#list'), '재료 파일이 없어도 안내 글만 나옴')
    pg = page(390, 844, 'b_boardpic'); pg.click('[data-tab=live]'); ok('현황판' in pg.inner_text('#list'), '블록 파일을 빼도 나머지 그대로')
    b.close()
ok(not errs, '오류 0' + (' ← ' + ' / '.join(errs[:4]) if errs else ''))
print('통과' if not fails else f'실패 {len(fails)}'); sys.exit(bool(fails))

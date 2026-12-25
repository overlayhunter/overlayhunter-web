# -*- coding: utf-8 -*-
r"""홈페이지 새 옷 입히기 — 꿀색·먹색·크림색 옷을 유튜브 방송 색(남색 바탕·흰 패널·파란 포인트)으로.

  python -X utf8 바꿈.py                    원본\ → 새옷\  (이 폴더 기준)
  python -X utf8 바꿈.py <본판 폴더> <나갈 폴더>   작업 PC 의 본판에 그대로 돌릴 때
  인자가 1개거나 나갈 폴더가 본판이면 아무것도 안 쓰고 멈춘다(본판 위에 바로 쓰려면 맨 끝에 --덮어쓰기).

하는 일 (파일마다 이 순서):
  1) 손질표(PATCH): 장식 걷어내기·새 틀 — 원본 글자를 정확히 찾아 바꿈(못 찾으면 '못 찾음'으로 알림, 멈추지 않음)
  2) 글자색 맞추기: 포인트색 바탕 위 글자는 흰색, 남색 바탕 위 포인트 글자는 하늘색
  3) 굵은 테두리·딱딱한 그림자 → 가는 선·부드러운 그림자
  4) 색 바꿈표(MAP): 162가지 색 → 정해진 새 색
바뀐 파일만 나갈 폴더에 쓴다(안 바뀐 파일은 안 씀). 줄 끝(CRLF·LF)은 본판 그대로 둔다(고친 줄만 달라짐). 자료 파일(data*.js)·포스터 만들기·카드·게임판은 건드리지 않는다.
r"""
import os, re, sys, glob

HERE = os.path.dirname(os.path.abspath(__file__))
# 인자는 0개(이 폴더의 원본\ → 새옷\) 아니면 딱 2개(본판 폴더, 나갈 폴더). 1개·3개 이상이면 아무것도 안 쓰고 멈춤.
_인자 = [a for a in sys.argv[1:] if a != "--덮어쓰기"]
if len(_인자) not in (0, 2):
    sys.exit("멈춤: 인자는 없거나 2개여야 합니다 →  python -X utf8 바꿈.py <본판 폴더> <나갈 폴더>   (아무것도 안 썼습니다)")
SRC = os.path.abspath(_인자[0]) if _인자 else os.path.join(HERE, "원본")
DST = os.path.abspath(_인자[1]) if _인자 else os.path.join(HERE, "새옷")
if not os.path.isfile(os.path.join(SRC, "index.html")):
    sys.exit(f"멈춤: 본판 폴더에 index.html 이 없습니다 → {SRC}   (아무것도 안 썼습니다)")
if "--덮어쓰기" not in sys.argv:
    # 나갈 폴더가 본판이거나 본판처럼 생겼으면(= index.html 과 data.js 가 같이 있으면) 덮어쓰지 않고 멈춤
    if os.path.normcase(SRC) == os.path.normcase(DST) or (os.path.isfile(os.path.join(DST, "index.html")) and os.path.isfile(os.path.join(DST, "data.js"))):
        sys.exit(f"멈춤: 나갈 폴더가 본판(또는 본판 사본)입니다 → {DST}\n      새 빈 폴더를 주세요. 정말 본판 위에 바로 쓰려면 맨 끝에 --덮어쓰기 를 붙입니다.   (아무것도 안 썼습니다)")

# ── 새 색 ─────────────────────────────────────────
남색, 깊은남, 파랑, 하늘, 금, 빨강 = "#0C2240", "#071527", "#1E88E5", "#40C4FF", "#FFD640", "#E12D37"

MAP = {
    # 먹(글자·테두리) → 남색
    "#17140A": 남색, "#141414": 남색, "#14110A": 남색,
    # 종이(크림) → 흰색·아주 옅은 파랑
    "#F4EFE2": "#FFFFFF", "#F4F1EA": "#FFFFFF", "#FFFDF8": "#FFFFFF", "#FBF9F4": "#F1F6FC",
    "#E9E4D8": "#E4ECF5", "#E9E2D0": "#EEF2F7", "#E0DBCF": "#F1F4F8", "#DAD4C6": "#E4EAF2",
    "#DDD7C9": "#EAF1F9", "#CFC9BB": "#DCE4EE", "#E4DFD3": "#E8EEF5", "#E6D8BC": "#DCE5F0",
    "#D9D2C1": "#D5DEEA", "#D9D4C7": "#D5DEEA",
    # 꿀(포인트) → 파랑
    "#F0A53A": 파랑, "#F5A623": 파랑, "#B5700A": "#1565C0",
    # 옅은 노랑 강조 → 옅은 파랑 / 진노랑 경고는 금색 하나로
    "#FFF3C4": "#EAF4FF", "#FFF3CF": "#EAF4FF", "#FFD400": 금,
    # 선
    "#8C877B": "#A9B8CC", "#6E695E": "#DDE5EF", "#CFC6B0": "#D5DEEA", "#B9B3A6": "#D5DEEA", "#B9B09A": "#A9B8CC",
    # 흰 패널 위 흐린 글자
    "#5D574B": "#4A5D78", "#6B665B": "#5F7189", "#5C574D": "#4A5D78", "#4A463E": "#3D4E66", "#4A4437": "#3D4E66",
    "#4A4436": "#3D4E66", "#4A453A": "#3D4E66", "#4A4842": "#5F7189", "#3A362F": "#3D4E66", "#B9B3A3": "#A9BDD6",
    # 남색 바탕 위 선·흐린 글자
    "#57534A": "#2A4A78", "#BDBAB2": "#A9BDD6", "#A7A399": "#8DA3BF", "#E8E0CC": "#DCE8F6",
    "#1E1D1B": "#0E2748", "#24231F": "#12305A",
    # 빨강 한 가지(흰 패널 위 글자) / 요금·강조 갈색 → 파랑
    "#A61B1B": "#C62828", "#C6330B": "#C62828", "#C92A2A": "#C62828", "#A8320F": "#C62828", "#8A2408": "#C62828",
    "#8A3B00": "#1565C0", "#7A3300": "#1565C0",
    "#FF8A66": "#FF8A80", "#FFD9C7": "#FFE3E3", "#B3261E": "#C62828",
    # 파랑·초록
    "#1B5A86": "#1565C0", "#1864AB": "#1565C0", "#7FB8DE": 하늘, "#BFDDF0": "#E3F1FE", "#B9DDF5": "#90CAF9",
    "#1B6B3A": "#1B7A45", "#0B4F2A": "#1B7A45",
}
# 파일마다 따로 더 바꾸는 색
MAP_MORE = {
    "b_over.js": {"#101114": "#081C36", "#26272C": "#143259", "#3A3B40": "#2A4A78", "#1B1C20": "#0E2748",
                  "#34353A": "#234572", "#222": "#0E2748", "#CCC": "#C3D3E8", "#AAA": "#A9BDD6", "#BBB": "#B5C7DE",
                  "#8A8B90": "#8DA3BF"},
    "b_month.js": {"#000": 남색, "#333": "#12305A"},
}
# 손대지 않는 파일(포스터 만들기·카드·게임판·현황판 TV·자랑 카드 테마·광고 로고 바탕색)
SKIP = {"b_poster.js", "b_hand.js", "b_play.js", "b_show.js", "b_club.js"}
# 포인트 글자가 남색 바탕 위에 놓이는 파일(하늘색으로)
DARK_FILES = {"b_over.js"}
# 포인트색 단추 위에 얹히는 그림(흰 선으로)
SVG_WHITE = {"flash.svg", "x.svg"}

꿀식 = r"(?:var\(--꿀[^)]*\)|#F0A53A|#F5A623)"
먹식 = r"(?:var\(--먹[^)]*\)|#17140A|#141414|#14110A)"
글자색 = r"(?<![-\w])color:\s*"


def fix_rules(s, dark):
    """규칙 한 묶음({ } 안·style="") 단위로 글자색을 맞춘다."""
    def body(m):
        b = m.group(1)
        if re.search(r"background(?:-color)?:\s*" + 꿀식, b, re.I):
            b2 = re.sub(글자색 + r"(?:" + 먹식 + r"|var\(--point-ink\))", "color:#fff", b, flags=re.I)
            if not re.search(글자색, b2):
                b2 = b2.rstrip("; ") + ";color:#fff"
            b2 = re.sub(r"border:\s*[\d.]+px solid " + 먹식, "border:1px solid " + 파랑, b2, flags=re.I)
            return m.group(0).replace(b, b2)
        if re.search(r"background(?:-color)?:\s*" + 먹식, b, re.I):
            b2 = re.sub(글자색 + 꿀식, "color:" + 하늘, b, flags=re.I)
            return m.group(0).replace(b, b2)
        b2 = re.sub(글자색 + 꿀식, "color:" + (하늘 if dark else "#1976D2"), b, flags=re.I)
        return m.group(0).replace(b, b2)
    s = re.sub(r"\{([^{}]*)\}", body, s)
    s = re.sub(r'style=\\?"([^"\\]*)\\?"', body, s)
    return s


def soften(s):
    """딱딱한 그림자·굵은 먹 테두리를 걷어 낸다."""
    ink = r"(?:var\(--먹[^)]*\)|#17140A|#141414|#000|rgba\(20,\s*20,\s*20,\s*\.9\))"
    s = re.sub(r"box-shadow:\s*-?\d+px \d+px(?: 0)? " + ink, "box-shadow:0 2px 8px rgba(12,34,64,.12)", s, flags=re.I)
    s = re.sub(r"border:\s*(?:1\.5|2|3)px solid " + ink, "border:1px solid #B8C7DA", s, flags=re.I)
    return s


def map_colors(s, name):
    m = dict(MAP); m.update(MAP_MORE.get(name, {}))
    def rep(x):
        h = x.group(0)
        return m.get(h.upper(), h)
    s = re.sub(r"#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b", rep, s)
    s = re.sub(r"rgba\(20,\s*20,\s*20,", "rgba(12,34,64,", s)
    s = re.sub(r"rgba\(240,\s*165,\s*58,\s*\.16\)", "rgba(30,136,229,.08)", s)
    return s


def title_font(s):
    """제목 글씨체(굵은 붓글씨꼴) → 프리텐다드 굵게."""
    s = re.sub(r"font:\s*(?!\d00 |bold )([^;}\"'`]*?)\s*var\(--제목", r"font:800 \1 var(--제목", s)
    s = re.sub(r"font:\s*(?!\d00 )([^;}\"'`]*?)\s*OHTitle,sans-serif", r"font:800 \1 Pretendard,OT본문,sans-serif", s)
    return s


# ── 손질표 ────────────────────────────────────────
P_옷 = [
 # 글꼴: 제목용 붓글씨꼴은 안 받음, 본문 프리텐다드는 폰에서도 받음
 ('@font-face{font-family:"OT제목";src:url("옷_조각/제목.woff2") format("woff2");font-display:swap}\n@media (hover:hover) and (pointer:fine){\n  @font-face{font-family:"OT본문";src:url("옷_조각/본문.woff2") format("woff2");font-weight:500 800;font-display:swap}\n}',
  '@font-face{font-family:"OT본문";src:url("옷_조각/본문.woff2") format("woff2");font-weight:500 800;font-display:swap}'),
 # 색 이름표(남색 바탕)
 ('--bg:#141414; --card:#1E1D1B; --card2:#24231F; --line:#57534A;\n  --ink:#F4F1EA; --dim:#BDBAB2; --faint:#A7A399;\n  --point:#F0A53A; --point-ink:#141414; --warn:#FF8A66; --ok:#7FB8DE; --pin:#7FB8DE;\n  --r:4px; --pad:12px; --gap:10px;\n  --종이:#F4F1EA; --먹:#141414; --꿀:#F0A53A; --칸:63px;\n  --제목:"OT제목","OHTitle","Apple SD Gothic Neo","Noto Sans KR",sans-serif;',
  '--bg:#071527; --card:#0E2748; --card2:#12305A; --line:#2A4A78;\n  --ink:#F2F7FD; --dim:#A9BDD6; --faint:#8DA3BF;\n  --point:#1E88E5; --point-ink:#fff; --warn:#FF8A80; --ok:#40C4FF; --pin:#40C4FF;\n  --r:12px; --pad:12px; --gap:10px;\n  --종이:#fff; --먹:#0C2240; --꿀:#1E88E5; --하늘:#40C4FF; --금:#FFD640; --칸:63px;\n  --제목:"Pretendard","OT본문","Apple SD Gothic Neo","Noto Sans KR",sans-serif;'),
 # 흰 패널 안 색 이름표
 ('.thead,.orow,.card,.box,.minebox,.week,.month,.morelist,.hid,.qz-item,.bp-card,.bk .cal{\n  --card:#F4F1EA; --card2:#FBF9F4; --line:#8C877B; --ink:#141414; --dim:#4A463E; --faint:#5C574D;\n  --warn:#A8320F; --ok:#1B5A86; --pin:#1B5A86; color:var(--ink);',
  '.orow,.card,.box,.minebox,.week,.month,.morelist,.hid,.qz-item,.bp-card,.bk .cal{\n  --card:#fff; --card2:#F1F6FC; --line:#C9D6E6; --ink:#0C2240; --dim:#4A5D78; --faint:#5F7189;\n  --warn:#C62828; --ok:#1565C0; --pin:#1565C0; color:var(--ink);'),
 ('#nav,#ad_top,.ad-side{\n  --bg:#141414; --card:#141414; --card2:#24231F; --line:#57534A; --ink:#F4F1EA; --dim:#BDBAB2; --faint:#A7A399;',
  '#nav,#ad_top,.ad-side,.thead{\n  --bg:#071527; --card:#0A1E3A; --card2:#12305A; --line:#2A4A78; --ink:#F2F7FD; --dim:#A9BDD6; --faint:#8DA3BF;'),
 ('html,body{font-family:"Pretendard","Apple SD Gothic Neo","Noto Sans KR","OT본문",system-ui,sans-serif;',
  'html,body{font-family:"Pretendard","OT본문","Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;'),
 # 맨 위 이름 띠: 꿀색 띠·체크무늬·흘러내리는 꿀 → 남색 방송 띠
 ('#app::before{content:"오버레이 사냥꾼";grid-area:mark;height:36px;display:flex;align-items:center;padding:1px 0 0 70px;\n  font:20px/1 var(--제목);letter-spacing:.01em;color:var(--먹);\n  background:url("옷_조각/logo.png") 10px 50%/auto 32px no-repeat,\n    url("옷_조각/check-end.svg") calc(100% - 16px) 50%/48px 16px no-repeat,var(--꿀)}',
  '#app::before{content:"오버레이 사냥꾼";grid-area:mark;height:42px;display:flex;align-items:center;padding:0 0 0 72px;\n  font:19px/1 var(--제목);letter-spacing:-.01em;color:#fff;\n  background:url("옷_조각/logo.png") 10px 50%/auto 34px no-repeat,linear-gradient(90deg,#0C2240,#123A6E);box-shadow:inset 0 -2px 0 #1E88E5}'),
 ('#app::after{content:"";grid-area:mark;align-self:end;height:12px;margin-bottom:-11px;z-index:4;pointer-events:none;\n  background:url("옷_조각/honey.svg") 0 0/96px 12px repeat-x}',
  '#app::after{content:none}'),
 # 둘째 묶음(98a2c5e) 폰 머리띠 줄이기: 옛 옷은 바탕 3겹(로고·체크·꿀) → 새 옷은 2겹(로고·남색 바림)
 ('@media (max-width:599px) and (min-height:480px){#app::before{height:32px;background-size:auto 28px,48px 16px,auto}',
  '@media (max-width:599px) and (min-height:480px){#app::before{height:34px;background-size:auto 28px,auto}'),
 ('#ad_top{background:#24231F;border-bottom:0;padding:13px 10px 5px;', '#ad_top{background:#0A1E3A;border-bottom:1px solid #1B3A66;padding:9px 10px 5px;'),
 # 아래 메뉴: 그림은 한 벌(선 그림)만 쓰고 색으로 켜짐 표시
 ('#nav{border-top:1px solid #BDBAB2;background:#141414}', '#nav{border-top:1px solid #1B3A66;background:#081A33}'),
 ('#nav button::before{content:"";width:32px;height:25px;border-radius:3px;background:center/21px 21px no-repeat}',
  '#nav button::before{content:"";width:32px;height:25px;background:center/22px 22px no-repeat;opacity:.78}\n#nav button.on::before{opacity:1;filter:brightness(0) invert(1)}'),
 ('#nav button.on{border-top-color:var(--꿀)}\n#nav button.on::before{background-color:var(--종이)}', '#nav button.on{border-top-color:var(--하늘)}'),
 ('#nav button.on{background:none;color:var(--꿀)}', '#nav button.on{background:none;color:var(--하늘)}'),
 # '바로' 단추
 ('#oq_btn{background:var(--꿀) url("옷_조각/flash.svg") center/24px 24px no-repeat;border:2px solid var(--먹);outline:1px solid var(--꿀);\n  border-radius:4px;color:transparent;font-size:0;bottom:7px;left:5px}',
  '#oq_btn{background:var(--꿀) url("옷_조각/flash.svg") center/24px 24px no-repeat;border:0;outline:0;box-shadow:0 2px 10px rgba(0,0,0,.35);\n  border-radius:12px;color:transparent;font-size:0;bottom:7px;left:5px}'),
 ('letter-spacing:-.02em;color:var(--먹)}\n#oq:has(#oq_panel.on) #oq_btn{background-position:center}', 'letter-spacing:-.02em;color:#fff}\n#oq:has(#oq_panel.on) #oq_btn{background-position:center}'),
 # 오늘 요약 칸: 벽지 위 삐뚠 메모지·테이프 → 납작한 남색 요약 띠
 ('.thead{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:84px;margin:0 calc(-1*var(--pad)) 7px;padding:8px 14px 5px 12px;position:relative;isolation:isolate;overflow:hidden;\n  background:linear-gradient(rgba(20,20,20,.42),rgba(20,20,20,.42)),#141414 url("옷_조각/wall-low.svg") center/cover no-repeat}\n.thead:first-child{margin-top:-10px}',
  '.thead{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:76px;margin:0 0 9px;padding:10px 12px 10px 14px;position:relative;isolation:isolate;overflow:hidden;color:var(--ink);\n  background:linear-gradient(135deg,#123A6E,#0C2240);border-radius:12px;box-shadow:inset 4px 0 0 #40C4FF,inset 0 0 0 1px #2A4A78}\n.thead:first-child{margin-top:0}'),
 ('.thead>div:first-child{position:relative;padding:5px 11px 4px;background:var(--종이);border:2px solid var(--먹);box-shadow:3px 4px 0 var(--먹);transform:rotate(-1.2deg)}\n.thead>div:first-child::before{content:"";position:absolute;left:44%;top:-9px;width:62px;height:14px;background:#D9D2C1;transform:rotate(-3deg)}',
  '.thead>div:first-child{position:relative;padding:0;min-width:0}\n.thead>div:first-child::before{content:none}'),
 ('.thead h1 em{font-style:normal;font-size:32px;line-height:1;padding:0 3px;background:linear-gradient(var(--꿀),var(--꿀)) 0 86%/100% 9px no-repeat}',
  '.thead h1 em{font-style:normal;font-size:32px;line-height:1;padding:0 3px;color:var(--하늘);font-variant-numeric:tabular-nums}'),
 ('.thead:has(.sub b)>div:first-child{padding:3px 10px 3px} ', ''),
 ('.thead .mapbtn{min-width:62px;min-height:54px;font-size:17px;transform:rotate(3deg);box-shadow:3px 3px 0 var(--먹)}',
  '.thead .mapbtn{min-width:62px;min-height:54px;font-size:16px;line-height:1.2}'),
 ('  body:not(.ot-done) .thead>div:first-child{animation:ot-붙기 .42s cubic-bezier(.2,1.2,.4,1) both}\n  body:not(.ot-done) .thead>div:first-child::before{animation:ot-테이프 .18s .42s ease-out both}\n', ''),
 # 단추: 포인트 단추는 파랑 바탕 흰 글자, 테두리 없음
 ('button,a.btn{border-radius:4px}', 'button,a.btn{border-radius:10px}'),
 ('button.main,a.btn.main,.mapbtn,[data-fclear]{background:var(--꿀);color:var(--먹);border:2px solid var(--먹);font-weight:800}',
  'button.main,a.btn.main,.mapbtn,[data-fclear]{background:var(--꿀);color:#fff;border:0;font-weight:800}'),
 ('.card .main,.box .main{box-shadow:2px 2px 0 var(--먹)}', ''),
 ('.chips button,.chips button:first-child{border-radius:4px;', '.chips button,.chips button:first-child{border-radius:999px;'),
 # 일정 줄: 시간 칸 옅은 파랑, 제휴 줄은 파란 시간 칸 + 흰 숫자, 줄 사이 가는 실선
 ('.orow,.orow.ga{--띠:#DDD7C9;border:0;padding:0;background:var(--종이) linear-gradient(90deg,var(--띠) var(--칸),var(--종이) 0);border-top:1px solid #8C877B}',
  '.orow,.orow.ga{--띠:#EAF1F9;border:0;padding:0;background:var(--종이) linear-gradient(90deg,var(--띠) var(--칸),var(--종이) 0)}\n.orow.ga .ohead .t,.orow.ga .ohead .t small{color:#fff}'),
 ('.orow+.orow{border-top:1px dashed #6E695E}', '.orow+.orow{border-top:1px solid #E1E8F1}'),
 ('margin:-5px 0;padding:6px 4px 5px;font:20px/1.1 var(--제목);text-align:center;letter-spacing:-.02em}', 'margin:-5px 0;padding:6px 4px 5px;font:20px/1.1 var(--제목);text-align:center;letter-spacing:-.02em;font-variant-numeric:tabular-nums}'),
 ('.orow.past .ohead .n{opacity:.86}', '.orow.past .ohead .n{opacity:.7}'),
 # 이름표(태그): 삐뚠 테이프·겹테두리 → 납작한 알약
 ('.tag{border-radius:2px;', '.tag{border-radius:6px;'),
 ('.tag.ga{background:url("옷_조각/strip.svg") center/100% 100% no-repeat;color:var(--먹);padding:2px 12px;transform:rotate(-4deg)}',
  '.tag.ga{background:var(--꿀);color:#fff;padding:2px 8px}'),
 ('.tag.sat,.tag.satn,.ohead button.tag.sat{background:#BFDDF0;border:1.5px solid var(--먹);color:var(--먹);font-weight:800}',
  '.tag.sat,.tag.satn,.ohead button.tag.sat{background:#E3F1FE;border:1px solid #90CAF9;color:#1565C0;font-weight:800}'),
 ('.tag.live{background:var(--꿀);color:var(--먹);border:2px solid var(--먹);transform:rotate(-3deg)}', '.tag.live{background:#E12D37;color:#fff;border:0}'),
 ('.tag.off{background:var(--먹);color:var(--종이);border:2px solid var(--종이);outline:1px solid var(--먹)}', '.tag.off{background:#0C2240;color:#fff;border:0;outline:0}'),
 ('.tag.pin{border:1.5px solid var(--먹);color:var(--먹);background:#BFDDF0}', '.tag.pin{border:1px solid #90CAF9;color:#1565C0;background:#E3F1FE}'),
 ('.tag.okgo{background:#CFE8D5;border:1.5px solid var(--먹);color:#0B4F2A;padding:1px 6px}', '.tag.okgo{background:#E0F3E7;border:1px solid #9AD3B0;color:#1B7A45;padding:1px 6px}'),
 # 제목 줄: 점선 밑줄 → 짧은 파란 밑줄 / 작은 제목 옆 점선 → 가는 실선
 ('h1{font:25px/1.15 var(--제목);letter-spacing:0;margin:2px 0 12px}', 'h1{font:23px/1.2 var(--제목);letter-spacing:-.02em;margin:2px 0 12px}'),
 ('background:repeating-linear-gradient(90deg,#7FB8DE 0 14px,transparent 14px 20px) 0 100%/114px 4px no-repeat}', 'background:linear-gradient(90deg,#1E88E5,#40C4FF) 0 100%/44px 3px no-repeat}'),
 ('h2::after{content:"";flex:1;min-width:16px;border-top:2px dashed var(--line)}', 'h2::after{content:"";flex:1;min-width:16px;border-top:1px solid var(--line)}'),
 # 카드·달력 칸
 ('.card,.card.big,.box,.bp-card{border:0;border-radius:2px;background:var(--종이)}', '.card,.card.big,.box,.bp-card{border:0;border-radius:12px;background:var(--종이)}'),
 ('.card[data-q] [data-pub]{background:var(--먹);color:var(--종이);border-color:var(--먹);font-weight:800;padding:0 11px}',
  '.card[data-q] [data-pub]{background:var(--꿀);color:#fff;border-color:var(--꿀);font-weight:800;padding:0 11px}'),
 ('#detail>.sticky+.row>.pth{width:64px;height:80px;border:2px solid var(--종이);transform:rotate(-2deg);font-size:30px}', '#detail>.sticky+.row>.pth{width:64px;height:80px;border:0;border-radius:8px;font-size:30px}'),
 ('#detail .sticky button.fav.on{color:var(--꿀)}', '#detail .sticky button.fav.on{color:var(--금)}'),
 ('button.fav.on{background:none;color:#A8320F}', 'button.fav.on{background:none;color:#F5A300}'),
 ('.orow .fav-star,.card .fav-star{color:#A8320F}', '.orow .fav-star,.card .fav-star{color:#F5A300}'),
 ('.week .today{box-shadow:inset 0 0 0 2px var(--먹)}', '.week .today{box-shadow:inset 0 0 0 2px var(--꿀)}'),
 ('.morelist>*::before{content:"";margin-top:-5px;width:34px;height:34px;flex:none;border-radius:3px;background:#FBF9F4 center/24px 24px no-repeat;box-shadow:0 0 0 1.5px var(--먹)}',
  '.morelist>*::before{content:"";margin-top:-5px;width:36px;height:36px;flex:none;border-radius:10px;background:#EAF4FF center/22px 22px no-repeat}'),
 ('border-top:1px dashed #6E695E;border-radius:0;font:19px/1.2 var(--제목);padding:5px 16px 0 14px}', 'border-top:1px solid #E1E8F1;border-radius:0;font:17px/1.2 var(--제목);padding:5px 16px 0 14px}'),
 ('.sat-pub{border-top:1px dashed #6E695E;padding:8px 0}', '.sat-pub{border-top:1px solid #E1E8F1;padding:8px 0}'),
 ('text-decoration:none;background:linear-gradient(var(--꿀),var(--꿀)) 0 calc(100% - 11px)/100% 7px no-repeat}', 'text-decoration:none;color:#1565C0}'),
 ('.hbody{padding:0 12px 12px 20px} .hrow{border-top:1px dashed #6E695E;', '.hbody{padding:0 12px 12px 20px} .hrow{border-top:1px solid #E1E8F1;'),
 ('#oq_panel{border:2px solid var(--꿀);border-radius:4px;', '#oq_panel{border:1px solid #2A4A78;border-radius:14px;'),
 ('#list .dl .r .m,#list .dl .on2{color:var(--ink);text-decoration:underline 4px #F0A53A;', '#list .dl .r .m,#list .dl .on2{color:var(--ink);text-decoration:underline 3px #40C4FF;'),
 ('#pubq0 [data-qclear]{background:#fff;color:#141414;border:2px solid #141414;', '#pubq0 [data-qclear]{background:#fff;color:#0C2240;border:1px solid #B8C7DA;'),
 # 큰 화면(컴퓨터): 크림 바탕 굵은 테두리·딱딱한 그림자 → 옅은 파랑 바탕 흰 카드·가는 선
 ('  :root{--bg:#F4F1EA;--card:#FFFDF8;--card2:#FFFDF8;--line:#8C877B;--ink:#141414;--dim:#4A463E;--faint:#5C574D;--warn:#A8320F;--ok:#1B5A86;--pin:#1B5A86;--종이:#FFFDF8;--pad:18px;--칸:76px}',
  '  :root{--bg:#EDF2F8;--card:#fff;--card2:#fff;--line:#C9D6E6;--ink:#0C2240;--dim:#4A5D78;--faint:#5F7189;--warn:#C62828;--ok:#1565C0;--pin:#1565C0;--종이:#fff;--pad:18px;--칸:76px}'),
 ('  #app::before{height:66px;font-size:30px;padding-left:120px;background:url("옷_조각/logo.png") 16px 50%/auto 58px no-repeat,var(--꿀)}\n  #app::after{height:16px;margin-bottom:-15px;background-size:128px 16px}',
  '  #app::before{height:64px;font-size:25px;padding-left:112px;background:url("옷_조각/logo.png") 16px 50%/auto 52px no-repeat,linear-gradient(90deg,#0C2240,#123A6E)}'),
 ('min-height:50px;padding:0 15px;font-size:18px;font-weight:800;color:var(--먹);border:0;border-radius:4px;letter-spacing:-.02em}', 'min-height:44px;padding:0 14px;font-size:16px;font-weight:700;color:#C9DAEE;border:0;border-radius:10px;letter-spacing:-.02em}'),
 ('  #nav button.on{background:var(--먹);color:var(--종이)} #nav button.on::before{background-color:transparent}\n  #nav button:not(.on):hover{background:rgba(20,20,20,.12)}',
  '  #nav button.on{background:#1E88E5;color:#fff}\n  #nav button:not(.on):hover{background:rgba(255,255,255,.10)}'),
 ('  #ad_top,.ad-side{--card:#E9E4D8;--card2:#E9E4D8;--line:#8C877B;--ink:#141414;--dim:#4A463E;--faint:#5C574D}\n  #ad_top{background:#E9E4D8;height:auto;min-height:92px;padding:18px 18px 6px;border-bottom:3px solid var(--먹)}',
  '  #ad_top,.ad-side{--card:#fff;--card2:#F1F6FC;--line:#C9D6E6;--ink:#0C2240;--dim:#4A5D78;--faint:#5F7189}\n  #ad_top{background:#fff;height:auto;min-height:92px;padding:18px 18px 6px;border-bottom:1px solid #C9D6E6}'),
 ('#detail{padding:18px 22px 28px;border-left:2px dashed #8C877B}', '#detail{padding:18px 22px 28px;border-left:1px solid #C9D6E6}'),
 ('{border:2px solid var(--먹)!important;box-shadow:4px 4px 0 var(--먹)}\n  .thead,.thead:first-child{margin:0 2px 11px;', '{border:1px solid var(--line)!important;box-shadow:0 2px 10px rgba(12,34,64,.07)}\n  .thead,.thead:first-child{border:0!important;margin:0 2px 11px;'),
 ('  .chips button,.row button,.mn button,a.btn,.morelist+*{border-color:var(--먹)} button.on{border-color:var(--먹)}', '  button.on{border-color:var(--꿀)}'),
 ('  .orow,.orow.ga{border:2px solid var(--먹);box-shadow:4px 4px 0 var(--먹)}\n  .orow+.orow{margin-top:-2px;border-top:1px dashed #6E695E}', '  .orow,.orow.ga{border:1px solid var(--line);box-shadow:none}\n  .orow+.orow{margin-top:-1px}'),
 ('.minebox .orow+.orow{margin-top:0;border-top:1px dashed #6E695E}', '.minebox .orow+.orow{margin-top:0;border-top:1px solid #E1E8F1}'),
 ('  #oq_panel{box-shadow:6px 6px 0 rgba(20,20,20,.9);border-color:var(--먹)}', '  #oq_panel{box-shadow:0 12px 36px rgba(12,34,64,.28);border-color:#C9D6E6}'),
 ('.morelist>:nth-child(2){border-top:0;box-shadow:0 -1px 0 #B9B3A6;min-width:0}', '.morelist>:nth-child(2){border-top:0;box-shadow:0 -1px 0 #E1E8F1;min-width:0}'),
 ('@media (min-width:840px) and (min-height:480px){.hgrp{border:2px solid var(--먹);box-shadow:4px 4px 0 var(--먹);margin:0 0 12px}', '@media (min-width:840px) and (min-height:480px){.hgrp{border:1px solid var(--line);box-shadow:none;margin:0 0 12px}'),
 ('@media (min-width:840px) and (min-height:480px){.band:not(.soft){border:2px solid var(--먹)}}', ''),
]

덧붙임_옷 = """
/* ── 새 옷(방송판) 덧붙임 · 2026-12-25 ── */
.thead>button,.thead [data-tmr]{background:var(--꿀);color:#fff;border:0;font-weight:800}
.kv b,.lvbox,.timer,.month button,.week button,.bk .hero{font-variant-numeric:tabular-nums}
@media (max-width:839px){#body{background:linear-gradient(180deg,#0A1E3A 0,#071527 360px)}}
/* 첫 화면 3D 그림(hero) 위 글: 그림에 묻히지 않게 남색 받침 (그림은 본판 그대로 켜 둠) */
body.hero-on #list .thead.hero-h>div:first-child{background:rgba(7,21,39,.86);padding:8px 12px;border-radius:10px}
"""

P_index = [
 ('<meta name="theme-color" content="#F0A53A">', '<meta name="theme-color" content="#0C2240">'),
 # 본판은 .ttf, 올릴 때 .woff 로 바뀜 → 둘 다 찾음(묶음으로 적으면 '그중 하나')
 (('@font-face{font-family:"OHTitle";src:url("옷_조각/제목.woff2") format("woff2"),url("글꼴/BlackHanSans-Regular.ttf");font-display:swap}',
   '@font-face{font-family:"OHTitle";src:url("옷_조각/제목.woff2") format("woff2"),url("글꼴/BlackHanSans-Regular.woff");font-display:swap}'),
  '@font-face{font-family:"OHTitle";src:local("Pretendard ExtraBold"),local("Pretendard-ExtraBold"),url("옷_조각/본문.woff2") format("woff2");font-weight:500 800;font-display:swap}'),
 ('  --bg:#0e0f12; --card:#181a20; --card2:#20232b; --line:#2c303a;\n  --ink:#f2f3f5; --dim:#9aa1ad; --faint:#666d79;\n  --point:#ffd23f; --point-ink:#17140a; --warn:#ff7a59; --ok:#58d68d; --pin:#7db7ff;',
  '  --bg:#071527; --card:#0E2748; --card2:#12305A; --line:#2A4A78;\n  --ink:#F2F7FD; --dim:#A9BDD6; --faint:#8DA3BF;\n  --point:#1E88E5; --point-ink:#fff; --warn:#FF8A80; --ok:#40C4FF; --pin:#40C4FF;'),
 ('.tag.off{background:var(--warn);color:#1a0b06}', '.tag.off{background:var(--warn);color:#0C2240}'),
 ('.band{background:var(--warn);color:#1a0b06;', '.band{background:var(--warn);color:#0C2240;'),
]
P_app = [
 ('content: "#F0A53A"', 'content: "#0C2240"'),
 ('el.style.color = red ? "#fff" : "#141414";', 'el.style.color = "#fff";'),
]
P_manifest = [
 ('"background_color": "#141414"', '"background_color": "#071527"'),
 ('"theme_color": "#F0A53A"', '"theme_color": "#0C2240"'),
]
P_ad = [
 ("(a.main ? '#5c3d00' : TONE[", "(a.main ? '#123A6E' : TONE["),   # 이름만 있는 메인 광고 네모: 갈색 → 남색
]
P_month = [
 # '지금 막 시작' 강조 칸: 파랑 바탕이 되므로 안쪽 글자도 흰색, 굵은 먹 테두리는 뺌
 ('.tt-c.hot small em{color:#17140a}', '.tt-c.hot small em{color:#fff}'),
 ('.tt-c.hot small,.tt-c.hot u{color:#17140a}', '.tt-c.hot small,.tt-c.hot u,.tt-c.hot small i{color:#fff}'),
 ('box-shadow:0 5px 14px rgba(0,0,0,.45);outline:2px solid #17140a}', 'box-shadow:0 5px 14px rgba(12,34,64,.35);outline:0}'),
]
PATCH = {"b_month.js": P_month, "b_ad.js": P_ad, "b_옷.css": P_옷, "index.html": P_index, "app/app.js": P_app, "manifest.webmanifest": P_manifest}
# index.html 은 꾸밈(<style>)과 머리 부분만 색을 바꾼다(아래 스크립트 속 자료 색은 그대로)
HEAD_ONLY = {"index.html"}


# ── 글 페이지(날짜별 일정·펍 모아보기 등 380여 쪽)가 같이 쓰는 꾸밈 s.css ──
MAP_S = {
    "#F7F4EE": "#EDF2F8", "#F4F5F9": "#EDF2F8", "#17181F": 남색, "#141826": 남색, "#5D6070": "#4A5D78", "#646B80": "#4A5D78",
    "#E6E0D4": "#D5DEEA", "#E4E7EF": "#D5DEEA", "#E8962A": 파랑, "#F5A524": 파랑, "#FFF3DF": "#EAF4FF", "#FFF4DC": "#EAF4FF",
    "#3F8FC4": "#1565C0", "#2F6FED": "#1565C0", "#DF3F45": 빨강, "#EF4444": 빨강,
    "#12141F": 남색, "#0F1324": 남색, "#22295A": "#123A6E", "#232A4D": "#12305A", "#141A33": "#0A1E3A", "#161B2E": 남색,
    "#1A1205": "#FFFFFF", "#FFD166": "#42A5F5", "#FFC53D": 하늘, "#FFC860": "#7FD4FF",
    "#FFF8E6": "#EAF4FF", "#FFF1D6": "#E1EEFC", "#FDE3A7": "#B9D8F7", "#F3DFAE": "#C6DEF7", "#FBF9F5": "#F7FAFD",
    "#C2410C": "#1565C0", "#B2600A": "#1565C0", "#9A5408": "#1565C0",
}


MAP_S.update({
    # t2.css(글 페이지 새 틀)의 금색·남보라 계열
    "#FFD76A": "#42A5F5", "#FFE28F": "#64B5F6", "#EAA21A": "#1976D2", "#8A4500": "#1565C0", "#A15C00": "#1565C0",
    "#7A4500": "#1565C0", "#B4410C": "#1565C0", "#8A4B00": "#1565C0", "#F2CF80": "#90CAF9", "#F7D58F": "#90CAF9",
    "#FFF5DA": "#EAF4FF", "#FFF5DF": "#EAF4FF", "#FFFAF0": "#F5FAFF",
    "#141A30": "#0A1E3A", "#161A28": "#0A1E3A", "#1D2446": "#12305A", "#1C2A66": "#123A6E", "#2B3352": "#12305A", "#262B3B": "#12305A",
})
금단 = {"#FFD76A": "#2E96F0", "#FFD166": "#2E96F0", "#FFE28F": "#2E96F0", "#FFC53D": 파랑, "#F5A524": "#1976D2"}   # 금색 단추 바림 → 파랑 바림
금식 = r"(?:#ffd76a|#ffd166|#ffc53d|#f5a524|var\(--or\)|var\(--gold2\))"


def 글페이지옷(s, 덧=""):
    def rule(m):
        b = m.group(1)
        blue_bg = re.search(r"linear-gradient\([^()]*(?:#ffd76a|#ffd166)[^()]*\)", b, re.I) or re.search(r"background(?:-color)?:\s*(?:#f5a524|var\(--or\)|var\(--gold2\))", b, re.I)
        b2 = re.sub(r"#1a1205", "#FFFFFF" if blue_bg else 남색, b, flags=re.I)
        b2 = re.sub(r"linear-gradient\([^()]*\)", lambda g: re.sub(r"#[0-9a-fA-F]{6}\b", lambda h: 금단.get(h.group(0).upper(), h.group(0)), g.group(0)) if re.search(r"#ffd76a|#ffd166", g.group(0), re.I) else g.group(0), b2)
        return m.group(0).replace(b, b2)
    s = re.sub(r"\{([^{}]*)\}", rule, s)
    def rep(x):
        h = x.group(0)
        return MAP_S.get(h.upper(), h)
    s = re.sub(r"#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b", rep, s)
    s = re.sub(r"rgba\(255,\s*243,\s*209,", "rgba(227,241,254,", s)
    s = re.sub(r"rgba\(15,\s*19,\s*36,", "rgba(12,34,64,", s)
    s = re.sub(r"rgba\(11,\s*14,\s*28,", "rgba(7,21,39,", s)
    s += 덧
    s = re.sub(r"rgba\(245,\s*165,\s*36,", "rgba(30,136,229,", s)
    s = re.sub(r"rgba\(255,\s*197,\s*61,", "rgba(64,196,255,", s)
    # 제목 붓글씨꼴 → 프리텐다드 굵게, 본문도 프리텐다드 먼저
    s = re.sub(r'font:\s*([^;}]*?)\s*"Black Han Sans",sans-serif', r'font:800 \1 "Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif', s)
    s = s.replace('font:16px/1.65 -apple-system,', 'font:16px/1.65 "Pretendard Variable",Pretendard,-apple-system,')
    s = re.sub(r"letter-spacing:\.[35]px", "letter-spacing:-.02em", s)
    return s


def 한파일(rel, 알림):
    if rel in ("s.css", "t2.css"):
        src = os.path.join(SRC, rel)
        if not os.path.isfile(src):
            return None
        s0 = open(src, encoding="utf-8", newline="").read()
        # 글 페이지 맨 위 '새 화면에서 보기' 띠는 쪽마다 박힌 색이라 여기서 덮어 씀(틀을 고치면 이 줄은 빼도 됨)
        덧 = '\nbody>a[href^="/?tab="][style]{background:#0C2240!important;color:#7FD4FF!important}\n' if rel == "s.css" else ""
        return s0, 글페이지옷(s0, 덧)
    if rel.replace("\\", "/") == "b1/b1.css":
        src = os.path.join(SRC, rel)
        if not os.path.isfile(src):
            return None
        return open(src, encoding="utf-8").read(), "/* 새 옷: 글 페이지의 꿀색 덧옷(b1)은 뺌 — 바탕 옷 s.css·t2.css 만 씀 */\n"
    name = os.path.basename(rel)
    src = os.path.join(SRC, rel)
    if not os.path.isfile(src):
        return None
    s0 = open(src, encoding="utf-8", newline="").read()
    s = s0
    for old, new in PATCH.get(rel.replace("\\", "/"), []):
        후보 = old if isinstance(old, (tuple, list)) else (old,)
        맞음 = [o for o in 후보 if s.count(o) == 1]
        if len(맞음) != 1:
            알림.append(f"  못 찾음({sum(s.count(o) for o in 후보)}번) {rel}: {후보[0][:60]!r}")
            continue
        s = s.replace(맞음[0], new)
    if rel.endswith(".webmanifest"):
        return s0, s
    if name in HEAD_ONLY:
        i = s.find("</style>")
        head, tail = s[:i], s[i:]
        head = map_colors(title_font(soften(fix_rules(head, False))), name)
        return s0, head + tail
    if name == "b_옷.css":
        # 메뉴 그림: 꺼짐 그림(-off) 한 벌만 남김 — 켜짐 표시는 밝기(filter)로. 가림(mask)은 안 씀(파일로 바로 열면 막혀서 오류가 쌓임)
        s = re.sub(r'#nav \[data-tab=\w+\](?:\.on)?::before\{background-image:url\("옷_조각/[\w-]+-on\.svg"\)\}[ ]*', "", s)
        s = re.sub(r'#nav \[data-tab=\w+\]\.on::before\{background-image:url\("옷_조각/[\w-]+-off\.svg"\)\}[ ]*', "", s)
        s = s.replace("border-radius:2px", "border-radius:10px").replace("border-radius:3px", "border-radius:8px").replace("border-radius:4px", "border-radius:10px")
        s = s.rstrip("\n") + "\n" + 덧붙임_옷
    s = map_colors(title_font(soften(fix_rules(s, name in DARK_FILES))), name)
    return s0, s


def main():
    알림, 바뀜, 글없음 = [], [], []
    rels = [os.path.relpath(f, SRC) for f in sorted(glob.glob(os.path.join(SRC, "b_*.js")))]
    rels = [r for r in rels if os.path.basename(r) not in SKIP]
    rels += ["b_옷.css", "index.html", "map_skin.js", os.path.join("app", "app.js"), "manifest.webmanifest", "s.css", "t2.css", os.path.join("b1", "b1.css")]
    for rel in rels:
        r = 한파일(rel, 알림)
        if r is None:
            if rel.replace("\\", "/") in ("s.css", "t2.css", "b1/b1.css"):
                글없음.append(rel.replace("\\", "/")); continue
            알림.append(f"  없음 {rel}"); continue
        s0, s = r
        if s != s0:
            out = os.path.join(DST, rel)
            os.makedirs(os.path.dirname(out), exist_ok=True)
            open(out, "w", encoding="utf-8", newline="").write(s)
            바뀜.append(rel)
    # 스위치 파일(app/switch.json)은 건드리지 않는다 — 첫 화면 3D 그림(hero)은 본판이 켜 둔 그대로(12-25 작업 PC 알림: 스위치·꺼 둔 기능은 본판 몫)
    # 그림 조각(svg): 색만 바꿈
    for f in sorted(glob.glob(os.path.join(SRC, "옷_조각", "*.svg"))):
        name = os.path.basename(f)
        s0 = open(f, encoding="utf-8", newline="").read()
        s = s0
        if name in SVG_WHITE:
            s = re.sub(r"#141414", "#FFFFFF", s, flags=re.I)
        s = map_colors(s, name)
        if s != s0:
            out = os.path.join(DST, "옷_조각", name)
            os.makedirs(os.path.dirname(out), exist_ok=True)
            open(out, "w", encoding="utf-8", newline="").write(s)
            바뀜.append(os.path.join("옷_조각", name))
    # 카드 그림: 퀴즈·한 장면 풀기·핸드 다시보기 카드를 영상 4색 방송 카드로 (12-25 #1225-105915, 카드옷.py)
    try:
        sys.path.insert(0, HERE)
        import 카드옷
        카드옷.입히기(SRC, DST, 알림, 바뀜)
    except ImportError:
        알림.append("  카드: 카드옷.py 가 없어 카드는 안 바꿈")
    # 정리판: 순서·덜어 보이기 덧옷을 b_옷.css 맨 끝에 붙임 (12-25 #1225-111010, 정리.css) — 끄기 = 같은 폴더에 정리.off 파일
    tidy, out = os.path.join(HERE, "정리.css"), os.path.join(DST, "b_옷.css")
    if os.path.isfile(os.path.join(HERE, "정리.off")):
        알림.append("  정리판: 정리.off 가 있어 안 붙임")
    elif not os.path.isfile(tidy):
        알림.append("  정리판: 정리.css 가 없어 안 붙임")
    elif not os.path.isfile(out):
        알림.append("  정리판: 새 b_옷.css 가 없어 못 붙임")
    else:
        s = open(out, encoding="utf-8", newline="").read()
        if "정리판 (12-25" not in s:
            open(out, "w", encoding="utf-8", newline="").write(s.rstrip("\n") + "\n\n" + open(tidy, encoding="utf-8").read())
        if "b_옷.css" not in 바뀜:
            바뀜.append("b_옷.css")
        알림.append("  정리판: b_옷.css 끝에 붙임")
    # 덧옷 세 장을 정리판 뒤에 차례로 붙임 (12-25 밤 사장님 #1225-214534 한눈판 · #1225-214729 꿀뺌 · #1225-214914 밝은파랑) — 끄기 = 같은 폴더에 <이름>.off
    for 덧 in ("한눈", "꿀뺌", "글줄임", "밝은파랑", "고급"):  # 고급 = 12-25 #1225-221230, 맨 끝
        f = os.path.join(HERE, 덧 + ".css")
        if os.path.isfile(os.path.join(HERE, 덧 + ".off")):
            알림.append(f"  {덧}: {덧}.off 가 있어 안 붙임"); continue
        if not os.path.isfile(f) or not os.path.isfile(out):
            알림.append(f"  {덧}: {덧}.css 가 없어 안 붙임"); continue
        s = open(out, encoding="utf-8", newline="").read()
        표 = f"/*덧옷:{덧}*/"
        if 표 not in s:
            open(out, "w", encoding="utf-8", newline="").write(s.rstrip("\n") + "\n\n" + 표 + "\n" + open(f, encoding="utf-8").read())
        if "b_옷.css" not in 바뀜:
            바뀜.append("b_옷.css")
        알림.append(f"  {덧}: b_옷.css 끝에 붙임")
    # 꾸밈 파일이 못 닿는 주황(#F0A53A): 앱 깔기 쪽·끊김 쪽 화면 (12-25 #1225-214729 "노란색 다 없애") — sw.js 는 본판 몫이라 안 건드림
    for rel in (os.path.join("app", "index.html"), "offline.html", os.path.join("app", "install.js")):
        f = os.path.join(SRC, rel)
        if not os.path.isfile(f):
            continue
        s0 = open(f, encoding="utf-8", newline="").read()
        s = s0.replace("background:#F0A53A;color:#141414", "background:#1E88E5;color:#fff").replace("background:var(--osb-accent,#F0A53A);color:#141414", "background:var(--osb-accent,#1E88E5);color:#fff")
        s = re.sub("#F0A53A", "#1E88E5", s, flags=re.I)
        if s != s0:
            o = os.path.join(DST, rel)
            os.makedirs(os.path.dirname(o), exist_ok=True)
            open(o, "w", encoding="utf-8", newline="").write(s)
            if rel not in 바뀜:
                바뀜.append(rel)
    if 글없음:
        알림.append("  글 페이지 꾸밈(" + "·".join(글없음) + ")은 이 본판에 없어 건너뜀 — 글 페이지는 옛 옷 그대로")
    print(f"바뀐 파일 {len(바뀜)}개 → {DST}")
    for b in 바뀜:
        print("  ", b)
    if 알림:
        print("알림:"); print("\n".join(알림))


if __name__ == "__main__":
    main()

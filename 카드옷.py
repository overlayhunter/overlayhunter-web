# -*- coding: utf-8 -*-
r"""홈페이지 카드 그림을 영상에서 쓰는 4색 방송 카드로 바꾼다 (12-25 지시 #1225-105915).
바꿈.py 가 맨 끝에 부른다 — 따로 돌릴 일 없음.

바꾸는 곳
  quiz_data.js   퀴즈 문제 카드(큰 것·작은 것) 그림 글 → 영상 카드 그림(<img>)
  hand_cards.js  한 장면 풀기·핸드 다시보기·큰 글씨 화면이 같이 쓰는 카드 틀 → 52장 그림 + 뒷면(남색·로고)
  b_hand.js·b_play.js·b_show.js  카드 그리는 한 줄(pic)만: 52장 그림이 있으면 그것을 먼저 씀
  카드\          카드 그림 53장(카드그림\ 폴더를 그대로 복사)

카드 그림은 응3 컴퓨터의 카드그림_만들기.py 가 영상 카드 원본에서 뽑는다. 묶음에 카드그림\ 폴더가 같이 들어 있어야 한다.
본판에서 카드 글을 만드는 곳(퀴즈 자료 만들기·카드 틀 만들기)을 고치면 이 파일은 필요 없어진다.
"""
import os, re, json, glob, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
그림폴더 = os.path.join(HERE, "카드그림")
주소 = "/카드/"                       # 홈페이지에서 카드 그림이 놓이는 자리
무늬 = {"s": "♠", "h": "♥", "d": "♦", "c": "♣"}
전부 = [r + s for r in "AKQJT98765432" for s in "shdc"]
값식 = r'"((?:[^"\\]|\\.)*)"'          # JSON 글자열 값 하나

옛줄 = "c[0] === 'T' ? CARD[c] : CARD[c[1]].replace('>@<', '>' + c[0] + '<')"
새줄 = "CARD[c] || CARD[c[1]].replace('>@<', '>' + c[0] + '<')"
그리는곳 = ["b_hand.js", "b_play.js", "b_show.js"]


def 부름(code):
    return code[0].replace("T", "10") + 무늬[code[1]]


def 고정(code, w, h, 돌림="rotate(0deg)", z="5"):
    """퀴즈 문제 카드: 크기가 px 로 정해진 것"""
    그림자 = f"0 {max(1, round(h * .03))}px {max(2, round(h * .045))}px rgba(0,0,0,.45)"
    return (f'<img src="{주소}{code}.webp" alt="{부름(code)}" width="{w}" height="{h}" draggable="false" '
            f'style="position:relative;display:inline-block;vertical-align:top;flex:none;width:{w}px;height:{h}px;'
            f'transform:{돌림};z-index:{z};filter:drop-shadow({그림자})">')


def 비례(code, alt):
    """카드 틀: 높이 --h 에 맞춰 커지는 것"""
    return (f'<img src="{주소}{code}.webp" alt="{alt}" draggable="false" '
            'style="position:relative;display:inline-block;vertical-align:top;flex:none;'
            'width:calc(var(--h)*0.714);height:calc(var(--h)*1);'
            'filter:drop-shadow(0 calc(var(--h)*0.03) calc(var(--h)*0.045) rgba(0,0,0,.45))">')


def 글(s):
    return json.dumps(s, ensure_ascii=False)


def 퀴즈(s, 알림):
    n = [0]

    def rep(m):
        code, 크기, 옛 = m.group(1), m.group(2), json.loads('"' + m.group(3) + '"')
        if "<img" in 옛:
            return m.group(0)
        wh = re.search(r"width:(\d+)px;height:(\d+)px", 옛)
        if not wh:
            알림.append(f"  카드: 퀴즈 {code}|{크기} 크기를 못 읽음 — 그대로 둠")
            return m.group(0)
        돌림 = re.search(r"transform:(rotate\([^)]*\))", 옛)
        z = re.search(r"z-index:(\d+)", 옛)
        n[0] += 1
        return f'"{code}|{크기}": ' + 글(고정(code, int(wh.group(1)), int(wh.group(2)), 돌림.group(1) if 돌림 else "rotate(0deg)", z.group(1) if z else "5"))

    s2 = re.sub(r'"([2-9TJQKA][shdc])\|(\w+)": ?' + 값식, rep, s)
    return s2, n[0]


def 틀(s):
    """hand_cards.js: 10·뒷면 값을 바꾸고 나머지 48장을 더함"""
    def rep(m):
        k = m.group(1)
        return f'"{k}": ' + 글(비례("back", "뒷면") if k == "?" else 비례(k, 부름(k)))

    s2 = re.sub(r'"(T[shdc]|\?)": ?' + 값식, rep, s)
    더 = [c for c in 전부 if f'"{c}":' not in s2]
    if 더:
        i = s2.rstrip().rstrip(";").rstrip().rfind("}")
        s2 = s2[:i] + "".join(f', "{c}": ' + 글(비례(c, 부름(c))) for c in 더) + s2[i:]
    return s2


def 입히기(SRC, DST, 알림, 바뀜):
    그림 = sorted(glob.glob(os.path.join(그림폴더, "*.webp")))
    if len(그림) < 53:
        알림.append(f"  카드: 카드그림 폴더에 그림이 {len(그림)}장뿐(53장 있어야 함) — 카드는 안 바꿈")
        return

    def 읽기(rel):
        p = os.path.join(SRC, rel)
        return open(p, encoding="utf-8", newline="").read() if os.path.isfile(p) else None

    def 쓰기(rel, s):
        out = os.path.join(DST, rel)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, "w", encoding="utf-8", newline="").write(s)
        바뀜.append(rel)

    쓴것 = False
    # 1) 퀴즈 문제 카드
    s0 = 읽기("quiz_data.js")
    if s0 is None:
        알림.append("  카드: quiz_data.js 없음")
    else:
        s, n = 퀴즈(s0, 알림)
        if s != s0:
            쓰기("quiz_data.js", s); 쓴것 = True
        elif "<img" not in s0:
            알림.append("  카드: quiz_data.js 에서 카드 글을 못 찾음 — 그대로 둠")

    # 2) 카드 틀 + 그리는 한 줄 (셋 다 맞아야 바꿈 — 하나라도 어긋나면 옛 카드·새 카드가 섞이므로 통째로 둠)
    h0 = 읽기("hand_cards.js")
    if h0 is None:
        알림.append("  카드: hand_cards.js 없음")
    else:
        줄 = {}
        for rel in 그리는곳:
            j0 = 읽기(rel)
            if j0 is None:
                continue
            if 새줄 in j0:
                줄[rel] = None                     # 이미 바뀌어 있음
            elif j0.count(옛줄) == 1:
                줄[rel] = j0.replace(옛줄, 새줄)
            else:
                알림.append(f"  카드: 못 찾음({j0.count(옛줄)}번) {rel} 의 카드 그리는 줄 — 카드 틀은 통째로 그대로 둠")
                줄 = False
                break
        if 줄 is not False:
            h = 틀(h0)
            if h != h0:
                쓰기("hand_cards.js", h); 쓴것 = True
            for rel, j in 줄.items():
                if j is not None:
                    쓰기(rel, j)

    # 3) 카드 그림
    if 쓴것:
        out = os.path.join(DST, 주소.strip("/"))
        os.makedirs(out, exist_ok=True)
        for f in 그림:
            shutil.copyfile(f, os.path.join(out, os.path.basename(f)))
        바뀜.append(os.path.join(주소.strip("/"), f"(카드 그림 {len(그림)}장)"))

# -*- coding: utf-8 -*-
r"""주소를 카톡·문자에 붙이면 뜨는 미리보기 그림(og:image) 만들기 — 2026-12-25 사장님 #1225-224149
"미리보기창 우리 로고 써서 이쁘게 바꿔".

지금 진짜 주소의 미리보기 그림은 세로로 긴 대회 표(900x1213)라 카톡이 가운데만 잘라 보여 줌 →
가로 1200x630(카톡·페이스북·트위터 공통) 한 장에 로고 크게 + 큰 글 두 줄만.

쓰는 법 (파이썬 + Pillow 만 있으면 됨, 이 폴더의 로고.png·글꼴\ 을 같이 둘 것)
  python 미리보기그림.py --out share.png                     # 날짜 없는 고정판
  python 미리보기그림.py --날짜 2026-12-25 --개수 44 --out summary-1.jpg   # 날마다 새로 찍는 판
  python 미리보기그림.py --판 파랑 ...                        # 파란 바탕 시안(기본 = 흰)
파이썬 안에서:  import 미리보기그림 as G;  G.만들기(날짜="2026-12-25", 개수=44).save("x.jpg", quality=90)

지킨 것: 꿀벌·노랑 장식 X(로고 자체는 그대로) · 밝은 파랑 + 흰색 · 글씨 검정 · 글 적게.
카톡은 2:1 로 가운데를 자름 → 위아래 15px 은 비워 둠.
"""
import argparse, datetime, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

여기 = os.path.dirname(os.path.abspath(__file__))
W, H, S = 1200, 630, 2          # S = 크게 그려 줄여서 가장자리 매끈하게
파랑, 진파랑, 옅파랑, 먹, 회색 = "#1976D2", "#1565C0", "#EAF3FE", "#111111", "#5A6472"
요일 = "월화수목금토일"


def _글꼴(굵기, 크기):
    return ImageFont.truetype(os.path.join(여기, "글꼴", "Pretendard-%s.otf" % 굵기), int(크기 * S))


def _가로(d, 글, f, 자간=0):
    return d.textlength(글, font=f) + 자간 * S * max(len(글) - 1, 0)


def _글(d, xy, 글, f, 색, 자간=0):
    """자간(글자 사이)을 줄여 쓰기 — 프리텐다드 제목은 살짝 좁혀야 단단해 보임"""
    x, y = xy
    if not 자간:
        d.text((x, y), 글, font=f, fill=색)
        return
    for ch in 글:
        d.text((x, y), ch, font=f, fill=색)
        x += d.textlength(ch, font=f) + 자간 * S


def _세로띠(w, h, 위, 아래):
    """위→아래 색 번짐"""
    a, b = Image.new("RGB", (w, h), 위), Image.new("RGB", (w, h), 아래)
    m = Image.linear_gradient("L").resize((w, h))
    return Image.composite(b, a, m)


def _로고(폭):
    lg = Image.open(os.path.join(여기, "로고.png")).convert("RGBA")
    lg = lg.crop(lg.getbbox())
    return lg.resize((int(폭), int(lg.height * 폭 / lg.width)), Image.LANCZOS)


def _날짜글(날짜):
    if not 날짜:
        return ""
    if isinstance(날짜, str):
        날짜 = datetime.date.fromisoformat(날짜)
    return "%d/%d(%s)" % (날짜.month, 날짜.day, 요일[날짜.weekday()])


def 만들기(날짜=None, 개수=None, 판="흰"):
    """날짜(2026-12-25 또는 date)·개수(오늘 대회 수)는 없어도 됨 → 고정판"""
    w, h = W * S, H * S
    파란판 = 판 == "파랑"
    im = _세로띠(w, h, "#1E88E5", 진파랑) if 파란판 else Image.new("RGB", (w, h), "#FFFFFF")
    d = ImageDraw.Draw(im, "RGBA")
    p = lambda v: int(v * S)

    # ── 왼쪽: 로고 자리 ──
    cx, cy, r = p(318), p(315), p(236)
    if 파란판:
        # 흰 동그란 판 + 옅은 그림자
        sh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(sh).ellipse((cx - r, cy - r + p(10), cx + r, cy + r + p(10)), fill=(8, 40, 90, 110))
        im.paste(sh.filter(ImageFilter.GaussianBlur(p(16))), (0, 0), sh.filter(ImageFilter.GaussianBlur(p(16))))
        d = ImageDraw.Draw(im, "RGBA")
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill="#FFFFFF")
    else:
        # 옅은 파랑 판이 왼쪽을 덮고, 오른쪽은 흰색 (비스듬히 잘린 경계)
        d.polygon([(0, 0), (p(640), 0), (p(560), h), (0, h)], fill=옅파랑)
        d.polygon([(p(640), 0), (p(652), 0), (p(572), h), (p(560), h)], fill=파랑)
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill="#FFFFFF")
        d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(25, 118, 210, 70), width=p(2))
    lg = _로고(p(400))
    im.paste(lg, (cx - lg.width // 2, cy - lg.height // 2 + p(4)), lg)
    d = ImageDraw.Draw(im, "RGBA")

    # ── 오른쪽: 글 ──
    x0 = p(690 if not 파란판 else 628)
    글색, 흐린색, 강조 = ("#FFFFFF", (255, 255, 255, 215), "#FFFFFF") if 파란판 else (먹, 회색, 파랑)
    날 = _날짜글(날짜)

    # 날짜 이름표 (고정판이면 '매일 업데이트')
    f이름표 = _글꼴("ExtraBold", 30)
    이름표 = (날 + " 오늘") if 날 else "매일 업데이트"
    tw = _가로(d, 이름표, f이름표)
    y = p(110)
    d.rounded_rectangle((x0, y, x0 + tw + p(44), y + p(58)), radius=p(29),
                        fill="#FFFFFF" if 파란판 else 파랑)
    d.text((x0 + p(22), y + p(29)), 이름표, font=f이름표, fill=진파랑 if 파란판 else "#FFFFFF", anchor="lm")

    # 큰 글 두 줄
    f큰 = _글꼴("Black", 96)
    _글(d, (x0, p(196)), "오늘의", f큰, 글색, 자간=-3)
    _글(d, (x0, p(302)), "홀덤 대회", f큰, 글색, 자간=-3)

    # 셋째 줄: 개수가 있으면 '44개 한눈에', 없으면 '일정 한눈에'
    f중 = _글꼴("ExtraBold", 50)
    y3 = p(430)
    if 개수:
        수 = "%d개" % int(개수)
        _글(d, (x0, y3), 수, f중, 강조, 자간=-1)
        xx = x0 + _가로(d, 수, f중, -1) + p(14)
        _글(d, (xx, y3), "한눈에", f중, 글색, 자간=-1)
    else:
        _글(d, (x0, y3), "일정", f중, 강조, 자간=-1)
        xx = x0 + _가로(d, "일정", f중, -1) + p(14)
        _글(d, (xx, y3), "한눈에", f중, 글색, 자간=-1)

    # 맨 아래: 주소
    f작 = _글꼴("Medium", 27)
    d.text((x0, p(522)), "overlayhunter.kr", font=f작, fill=흐린색)

    return im.resize((W, H), Image.LANCZOS)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--날짜", default="")
    ap.add_argument("--개수", type=int, default=0)
    ap.add_argument("--판", default="흰", choices=["흰", "파랑"])
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    im = 만들기(a.날짜 or None, a.개수 or None, a.판)
    if a.out.lower().endswith((".jpg", ".jpeg")):
        im.save(a.out, quality=90, optimize=True, progressive=True)
    else:
        im.save(a.out, optimize=True)
    print("만듦", a.out, im.size, os.path.getsize(a.out) // 1024, "KB")


if __name__ == "__main__":
    sys.exit(main())

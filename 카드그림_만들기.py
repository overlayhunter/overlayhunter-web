# -*- coding: utf-8 -*-
r"""영상에서 쓰는 4색 방송 카드(handreview\assets\cards_hd 52장 + 뒷면)를 홈페이지용 작은 그림으로 뽑는다.
(12-25 지시 #1225-105915 "홈페이지 홀덤 퀴즈 카드도 영상 카드 디자인으로")

  python -X utf8 카드그림_만들기.py      → 이 폴더 카드그림\<코드>.webp 52장 + back.webp

응3 컴퓨터에서만 돌린다(영상 카드 원본이 여기 있음). 나온 카드그림\ 폴더를 묶음에 같이 넣으면
작업 PC 는 바꿈.py 만 돌리면 된다. 영상 카드 그림이 바뀌면 이것부터 다시.
"""
import os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
HR = r"C:\핸드리뷰\연습용\handreview"
OUT = os.path.join(HERE, "카드그림")
H = 420                      # 폰 3배 화면·큰 글씨 화면(자랑 카드)까지 안 깨지는 높이
W = round(H * 780 / 1080)    # 영상 카드 비율 그대로 (303)


def main():
    os.makedirs(OUT, exist_ok=True)
    sys.path.insert(0, HR)
    import cards
    tot = 0
    for r in "23456789TJQKA":
        for s in "shdc":
            code = r + s
            im = Image.open(os.path.join(HR, "assets", "cards_hd", code + ".png")).convert("RGBA").resize((W, H), Image.LANCZOS)
            p = os.path.join(OUT, code + ".webp")
            im.save(p, "WEBP", quality=88, method=6)
            tot += os.path.getsize(p)
    back = cards.back(W * 2, H * 2).convert("RGBA").resize((W, H), Image.LANCZOS)
    p = os.path.join(OUT, "back.webp")
    back.save(p, "WEBP", quality=90, method=6)
    tot += os.path.getsize(p)
    print(f"카드 그림 53장 {W}x{H} → {OUT}  (모두 {tot // 1024}KB)")


if __name__ == "__main__":
    main()

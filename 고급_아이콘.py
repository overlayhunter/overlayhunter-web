# -*- coding: utf-8 -*-
"""고급판 아이콘 한 벌 (12-25 사장님 #1225-221230 "아이콘 정리 다 하고 심플하게·고급스럽게")
   고급.css 맨 끝 "아이콘 한 벌" 칸(자리 표시 두 줄 사이)을 다시 채운다. 아이콘을 고치거나 더할 땐 아래 '그림'·'자리' 표만 고치고
       python -X utf8 고급_아이콘.py
   규칙: 24칸 판 · 선만(채움 없음) · 굵기 1.8 · 끝 둥글게. 색은 자리마다 하나(먹·회색·파랑·흰색).
   가림(mask)은 안 씀 — 파일로 바로 열어도 오류가 없게 그림을 글자(data:)로 꾸밈 파일 안에 넣는다."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
CSS = os.path.join(HERE, "고급.css")

먹, 회색, 파랑, 흰 = "#1F2733", "#5F6B7A", "#1565C0", "#FFFFFF"

# 이름 → 선 그림(24x24 안의 조각들)
그림 = {
    "집": "<path d='M4 11.2 12 4l8 7.2V20H4z'/><path d='M10 20v-5.5h4V20'/>",
    "달력": "<rect x='3.5' y='5' width='17' height='15.5' rx='2.5'/><path d='M3.5 10h17M8 3v4M16 3v4'/>",
    "막대": "<path d='M6 20v-7M12 20V5M18 20V10'/>",
    "핀": "<path d='M12 21s-6.5-5.4-6.5-10.4a6.5 6.5 0 0 1 13 0C18.5 15.6 12 21 12 21z'/><circle cx='12' cy='10.5' r='2.3'/>",
    "공책": "<rect x='5' y='3.5' width='14' height='17' rx='2.5'/><path d='M9 8.5h6M9 12h6M9 15.5h3.5'/>",
    "줄셋": "<path d='M4 7h16M4 12h16M4 17h16'/>",
    "번개": "<path d='M13 3 5 13.5h6L10 21l9-11h-6.5z'/>",
    "엑스": "<path d='M6 6l12 12M18 6 6 18'/>",
    "아래": "<path d='M6 9.5l6 6 6-6'/>",
    "표": "<path d='M5.5 7h13A1.5 1.5 0 0 1 20 8.5V10a2 2 0 0 0 0 4v1.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 15.5V14a2 2 0 0 0 0-4V8.5A1.5 1.5 0 0 1 5.5 7z'/><path d='M14 9.2v1.2M14 11.6v1.2M14 14v1.2'/>",
    "물음": "<circle cx='12' cy='12' r='8.5'/><path d='M9.6 9.6a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.3 1-1.3 2M12 16.8v.1'/>",
    "선물": "<rect x='4' y='11' width='16' height='9.5' rx='1.5'/><rect x='3' y='7.5' width='18' height='3.5' rx='1'/><path d='M12 7.5v13M12 7.5C10.5 4 7.5 3.6 7.2 5.5 7 7 9 7.5 12 7.5zM12 7.5c1.500-3.5 4.5-3.9 4.8-2C17 7 15 7.5 12 7.5z'/>",
    "말풍선": "<path d='M6.5 4h11A2.5 2.5 0 0 1 20 6.500v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5v-7A2.5 2.5 0 0 1 6.5 4z'/>",
    "두칸": "<rect x='4' y='5' width='6.5' height='14' rx='1.5'/><rect x='13.5' y='5' width='6.5' height='14' rx='1.5'/>",
    "표그림": "<rect x='3.5' y='5' width='17' height='14' rx='2.5'/><path d='M3.5 10h17M9.5 10v9'/>",
    "사람": "<circle cx='12' cy='8.5' r='3.5'/><path d='M5 20c.6-3.6 3.4-5.5 7-5.5s6.4 1.9 7 5.5'/>",
    "화면": "<rect x='3.5' y='4.5' width='17' height='12' rx='2'/><path d='M9 20h6M12 16.5V20M7 11h2.2l1.4-3 2.2 5 1.3-2H17'/>",
    "우승컵": "<path d='M8 4.500h8v5a4 4 0 0 1-8 0zM8 6H5.5v1.500A2.5 2.5 0 0 0 8 10M16 6h2.5v1.500A2.5 2.5 0 0 1 16 10M12 13.5V17M9 20h6M10 17h4'/>",
    "지갑": "<rect x='3.5' y='6' width='17' height='13' rx='2.5'/><path d='M3.5 10.500h17M7 15h3'/>",
    "카드": "<rect x='6' y='3.5' width='12' height='17' rx='2.5'/><path d='M12 9l2.5 3-2.5 3-2.5-3z'/>",
    "폰": "<rect x='7' y='3' width='10' height='18' rx='2.5'/><path d='M11 17.5h2'/>",
    "지구": "<circle cx='12' cy='12' r='8.5'/><path d='M3.5 12h17M12 3.5c2.5 2.6 3.8 5.4 3.8 8.5s-1.3 5.9-3.8 8.5c-2.5-2.6-3.8-5.4-3.8-8.5S9.5 6.1 12 3.5z'/>",
    "신문": "<rect x='4' y='4.5' width='16' height='15' rx='2'/><path d='M8 9h8M8 12.5h8M8 16h5'/>",
    "여럿": "<circle cx='9' cy='9' r='3'/><path d='M3.5 19c.5-3 2.6-4.500 5.5-4.500s5 1.500 5.5 4.500M15.500 6.200a3 3 0 0 1 0 5.600M17 14.700c2 .5 3.200 2 3.500 4.300'/>",
    "별": "<path d='M12 4l2.500 5.100 5.600.800-4 3.900.900 5.600L12 16.800 7 19.400l.900-5.600-4-3.900 5.600-.800z'/>",
    "알림글": "<circle cx='12' cy='12' r='8.5'/><path d='M12 11v5.500M12 7.700v.1'/>",
    "연필": "<path d='M5 19l1-4L16.500 4.500a1.800 1.800 0 0 1 2.600 0l.400.400a1.800 1.800 0 0 1 0 2.600L9 18zM14.500 6.500l3 3'/>",
    "방패": "<path d='M12 3.500l7 2.500v5.500c0 4.300-2.800 7.400-7 9-4.200-1.600-7-4.700-7-9V6z'/>",
    "책": "<path d='M12 6.500C10.500 5.200 8.300 4.500 4 4.500v13c4.300 0 6.500.700 8 2 1.500-1.300 3.700-2 8-2v-13c-4.300 0-6.500.700-8 2zM12 6.500v13'/>",
    "가게": "<path d='M4.500 10.500v9h15v-9M3.500 10.500l1.800-6h13.400l1.800 6zM10 19.500V15h4v4.500'/>",
    "확성기": "<path d='M4 10v4h3l7 4V6l-7 4zM17 9.500a3.500 3.500 0 0 1 0 5'/>",
    "편지": "<rect x='3.5' y='5.5' width='17' height='13' rx='2.5'/><path d='M4.500 7.500l7.500 6 7.500-6'/>",
    "사진": "<rect x='3.5' y='4.5' width='17' height='15' rx='2.5'/><circle cx='9' cy='10' r='1.600'/><path d='M4.500 17.500l4.500-4.500 3.500 3.500 2.500-2.500 4.500 4.500'/>",
    "종": "<path d='M6.500 16.500V11a5.500 5.500 0 0 1 11 0v5.500l1.500 2h-14zM10.300 20.500a2 2 0 0 0 3.400 0'/>",
    "길": "<path d='M20 4 4 10.500l6.500 2.500L13 19.500z'/>",
    "종이": "<path d='M6.500 3.500h8l4 4v13h-12zM14.500 3.500v4h4M9.500 12h5M9.500 15.500h5'/>",
}

# (고르개, 그림 이름, 색[, 굵기]) — 자리마다 한 줄
자리 = [
    # 아래 메뉴: 꺼짐 = 회색, 켜짐 = 파랑
    ('#nav [data-tab=today]::before', "집", 회색), ('#nav [data-tab=today].on::before', "집", 파랑, 2),
    ('#nav [data-tab=cal]::before', "달력", 회색), ('#nav [data-tab=cal].on::before', "달력", 파랑, 2),
    ('#nav [data-tab=over]::before', "막대", 회색), ('#nav [data-tab=over].on::before', "막대", 파랑, 2),
    ('#nav [data-tab=pubs]::before', "핀", 회색), ('#nav [data-tab=pubs].on::before', "핀", 파랑, 2),
    ('#nav [data-tab=bank]::before', "공책", 회색), ('#nav [data-tab=bank].on::before', "공책", 파랑, 2),
    ('#nav [data-tab=more]::before', "줄셋", 회색), ('#nav [data-tab=more].on::before', "줄셋", 파랑, 2),
    # 더보기 줄: 먹 한 색
    ('.morelist [data-tab=sat]::before', "표", 먹), ('.morelist [data-tab=first]::before', "물음", 먹),
    ('.morelist [data-old][href="/free/"]::before', "선물", 먹), ('.morelist [data-old][href="/kakao/"]::before', "말풍선", 먹),
    ('.morelist [data-tab=cmp]::before', "두칸", 먹), ('.morelist [data-tab=pic]::before', "표그림", 먹),
    ('.morelist [data-tab=my]::before', "사람", 먹), ('.morelist [data-tab=live]::before,.morelist [data-tab=board]::before', "화면", 먹),
    ('.morelist [data-tab=club]::before', "우승컵", 먹), ('.morelist [data-tab=tick]::before', "지갑", 먹),
    ('.morelist [data-tab=quiz]::before,.morelist [data-old][href="/quiz/"]::before', "카드", 먹),
    ('.morelist [data-app]::before', "폰", 먹), ('.morelist [data-old][href="/tour/"]::before', "지구", 먹),
    ('.morelist [data-old][href="/news/"]::before', "신문", 먹), ('.morelist [data-old][href="/meetup/"]::before', "여럿", 먹),
    ('.morelist [data-old][href="/review/"]::before', "별", 먹), ('.morelist [data-old][href="/about/"]::before', "알림글", 먹),
    ('.morelist [data-old][href="/corrections/"]::before', "연필", 먹), ('.morelist [data-old][href="/privacy/"]::before', "방패", 먹),
    ('.morelist [data-old][href="/schedule/"]::before', "달력", 먹), ('.morelist [data-old][href="/pubs/"]::before', "핀", 먹),
    ('.morelist [data-old][href="/guide/"]::before', "책", 먹),
    ('.morelist [data-tab=owner]::before,.morelist [data-tab=easy]::before', "번개", 먹), ('.morelist [data-tab=shopin]::before', "가게", 먹),
    ('.morelist [data-tab=adreq]::before', "확성기", 먹), ('.morelist [data-old][href="/pubs/poster/"]::before', "사진", 먹),
    ('.morelist [data-old][href="/ad/"]::before', "편지", 먹), ('.morelist [data-old][href="광고안내/index.html"]::before', "종이", 먹),
    ('.morelist [data-b="mine.go"]::before', "종", 먹),
    # 낱 단추
    ('.card[data-q] a.btn[href*="map.kakao"]::before', "길", 먹),
]


def 글자그림(이름, 색, 굵기=1.8):
    s = (f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='{색}' stroke-width='{굵기}' "
         f"stroke-linecap='round' stroke-linejoin='round'>{그림[이름]}</svg>")
    s = s.replace("%", "%25").replace("#", "%23").replace("<", "%3C").replace(">", "%3E").replace('"', "%22")
    return f'url("data:image/svg+xml,{s}")'


def main():
    줄 = []
    for t in 자리:
        고르개, 이름, 색 = t[0], t[1], t[2]
        굵기 = t[3] if len(t) > 3 else 1.8
        줄.append(f"{고르개}{{background-image:{글자그림(이름, 색, 굵기)}!important}}")
    # 색을 바꿔 가며 쓰는 낱 그림은 변수로
    줄.append(":root{" + ";".join([
        f"--고급-번개:{글자그림('번개', 파랑, 2)}", f"--고급-번개흰:{글자그림('번개', 흰, 2)}",
        f"--고급-엑스:{글자그림('엑스', 먹, 2)}", f"--고급-엑스흰:{글자그림('엑스', 흰, 2)}",
        f"--고급-아래:{글자그림('아래', 회색, 2)}",
    ]) + "}")
    s = open(CSS, encoding="utf-8", newline="").read()
    새 = "/*아이콘>*/\n" + "\n".join(줄) + "\n/*<아이콘*/"
    s2, n = re.subn(r"^/\*아이콘>\*/\n.*?^/\*<아이콘\*/", lambda m: 새, s, flags=re.S | re.M)   # 줄 맨 앞에 있는 자리 표시만
    if n != 1:
        raise SystemExit("고급.css 에 아이콘 자리 표시 두 줄이 없거나 여러 개입니다")
    open(CSS, "w", encoding="utf-8", newline="").write(s2)
    print(f"아이콘 {len(자리)}자리 · 그림 {len(그림)}가지 → 고급.css")


if __name__ == "__main__":
    main()

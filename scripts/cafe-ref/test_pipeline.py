# -*- coding: utf-8 -*-
"""수집기 자체 점검. 게시판에 접속하지 않고 임시 폴더의 가짜 게시판으로 돈다 (윈도우 · 약 10초).

    python scripts/cafe-ref/test_pipeline.py

확인하는 것
  1) 검색어가 한 글자만 달라도 다른 캡처로 보고, 같은 캡처를 다시 붙인 것만 버린다
  2) 판독하기 전에 끊기거나 그림을 못 받은 글은 본 글로 적히지 않는다
  3) 안 읽은 칸이 남은 판독표는 반영하지 않는다
  4) 사이트에 들어가는 그림에는 검색어만 남고 카페 이름 · 가게 이름 · 본문 · 사진이 없다
"""
import glob
import io
import json
import os
import shutil
import sys
import tempfile
import time

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = "C:/Windows/Fonts/malgunbd.ttf"
TS = '''const REF_CATEGORIES_ALL: RefCategory[] = [
  {
    slug: "interior",
    imagePrefix: "/cafe-ref-m/ref-x-",
    keywords: [
      "기존 누수",
    ],
  },
  {
    slug: "general",
    imagePrefix: "/cafe-ref-m/ref-g-",
    keywords: [
      "대전 누수",
    ],
  },
];
'''


def capture(keyword, dy=0):
    """네이버 검색 결과 캡처를 흉내 낸 그림. 카페 이름 · 가게 이름 · 본문 · 사진이 들어 있다."""
    im = Image.new("RGB", (1080, 420), "#efefef")
    d = ImageDraw.Draw(im)
    f = lambda size: ImageFont.truetype(FONT, size)
    d.rectangle((0, 0, 1080, 112), fill="white")
    d.rectangle((300, 0, 420, 7), fill=(150, 60, 40))      # 앞 캡처의 사진 끝자락
    d.rounded_rectangle((10, 12 + dy, 1050, 64 + dy), 26, fill="#f7f7f7")
    d.rectangle((30, 29 + dy, 51, 49 + dy), fill=(3, 199, 90))
    d.text((64, 26 + dy), keyword, fill="black", font=f(17))
    d.rectangle((213, 120, 853, 420), fill="white")
    d.text((230, 145), "비밀카페 이름은 여기", fill="#333333", font=f(15))
    d.text((230, 175), f"{keyword} 숨은가게", fill=(0, 104, 195), font=f(19))
    for y in (210, 233, 256):
        d.text((230, y), "본문에는 전화번호 0507 과 상호가 적혀 있다", fill="#444444", font=f(15))
    d.rectangle((740, 210, 840, 310), fill=(150, 60, 40))
    return im


def post_image(*keywords, dy=0):
    im = Image.new("RGB", (1080, 960 + 420 * len(keywords)), "white")
    for i, k in enumerate(keywords):
        im.paste(capture(k, dy), (0, 960 + 420 * i))
    b = io.BytesIO()
    im.save(b, "PNG")
    return b.getvalue()


def main():
    tmp = tempfile.mkdtemp()
    code = os.path.join(tmp, "scripts", "cafe-ref")
    shutil.copytree(HERE, code, ignore=shutil.ignore_patterns("work", "__pycache__"))
    os.makedirs(os.path.join(tmp, "app", "lib"))
    os.makedirs(os.path.join(tmp, "public", "cafe-ref-m"))
    with open(os.path.join(tmp, "app", "lib", "cafe-distribution.ts"), "w", encoding="utf-8") as f:
        f.write(TS)
    for name in ("ref-x-01.png", "ref-g-01.png"):      # ref-g-01 은 다른 업종에 이미 있는 같은 검색어
        capture("기존 누수").save(os.path.join(tmp, "public", "cafe-ref-m", name))

    sys.path.insert(0, code)
    sys.argv = ["test"]
    import common
    import collect
    import apply
    assert common.REPO == tmp, "임시 폴더가 아니라 실제 저장소를 보고 있다"
    time.sleep = lambda s: None

    # 두 번째 글은 첫 글의 캡처 하나를 1px 어긋나게 다시 붙이고, 한 글자만 다른 새 캡처를 더한다
    pages = {"101": post_image("대구 누수", "대전 누수"), "102": post_image("대구 누수", "대구 누전", dy=1)}
    broken = {"102"}

    def fake_get(url, binary=False, timeout=0):
        if binary:
            idx = url.rsplit("/", 1)[1][:-4]
            if idx in broken:
                raise OSError("끊긴 그림")
            return pages[idx]
        if "bmode=view" in url:
            return f'https://cdn.imweb.me/upload/x/{url.split("idx=")[1][:3]}.png'
        if "page=1" in url:
            return "bmode=view&idx=101 bmode=view&idx=102"
        return '<a href="?category=ABCDEFGHIJ">시험</a>' if "page=" not in url else ""
    common.get = collect.get = fake_get

    ledger = lambda: common.load_ledger()["posts"]
    table = os.path.join(common.PENDING, "keywords.json")
    read = lambda: json.load(open(table, encoding="utf-8"))

    # 1) 글자 지문
    key = common.text_key
    assert key(capture("대구 누수")) == key(capture("대구 누수", dy=2)) != key(capture("대전 누수"))
    assert key(Image.new("RGB", (1080, 420), "white")) == ""

    # 2) 끊긴 회차 : 본 글로 적히지 않고, 남은 묶음을 지우지 않고, 묶음이 사라져도 다시 들어온다
    collect.main()
    assert list(read().values()) == [None, None] and ledger() == {}
    collect.main()
    assert len(read()) == 2, "반영하지 않은 묶음을 지웠다"
    shutil.rmtree(common.PENDING)
    collect.main()
    assert len(read()) == 2, "끊긴 회차의 캡처가 다시 들어오지 않는다"

    # 3) 반만 읽은 판독표
    json.dump({"new_0001": "대구 누수", "new_0002": None}, open(table, "w", encoding="utf-8"), ensure_ascii=False)
    assert apply.main() == 1 and ledger() == {} and "대구 누수" not in open(common.TS_FILE, encoding="utf-8").read()

    # 4) 반영 : 그림을 못 받은 102 는 본 글이 아니고, 사이트 그림에는 검색어만 남는다
    json.dump({"new_0001": "대구 누수", "new_0002": "대전 누수"}, open(table, "w", encoding="utf-8"), ensure_ascii=False)
    assert apply.main() == 0
    assert list(ledger()) == ["101"] and not os.path.exists(common.PENDING) and glob.glob(common.WORK + "/batch_*")
    assert common.read_categories()[1]["interior"]["keywords"] == ["기존 누수", "대구 누수", "대전 누수"]
    raw, out = (np.asarray(im.convert("RGB")).astype(int)
                for im in (capture("대구 누수"), Image.open(os.path.join(common.PUBLIC_REF, "ref-x-02.png"))))
    dark = lambda a: a.min(2) < 120
    assert abs(raw[12:64] - out[12:64]).max() < 40, "검색창이 바뀌었다"
    assert not dark(out[:12]).any(), "검색창 위에 앞 캡처 조각이 남았다"
    x = 230 + int(ImageFont.truetype(FONT, 19).getlength("대구 누수"))
    assert dark(out[170:205, 225:x]).any(), "제목의 검색어까지 가렸다"
    assert not dark(out[170:205, x + 5:]).any(), "제목에 가게 이름이 남았다"
    assert not dark(out[115:170]).any() and not dark(out[205:]).any(), "카페 이름 · 본문 · 사진이 남았다"

    # 5) 다음 회차 : 다시 붙은 캡처는 버리고 한 글자만 다른 새 캡처는 가져온다
    broken.clear()
    collect.main()
    assert len(read()) == 1, "한 글자만 다른 검색어를 겹침으로 버렸거나, 이미 읽은 캡처를 또 가져왔다"
    shutil.rmtree(tmp, ignore_errors=True)
    print("\n자체 점검 통과")


if __name__ == "__main__":
    main()

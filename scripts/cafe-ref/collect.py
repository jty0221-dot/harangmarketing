# -*- coding: utf-8 -*-
"""1단계 — 새 캡처를 긁어와 판독 대기열에 넣는다.

    python scripts/cafe-ref/collect.py            # 새 게시글만 (빠름)
    python scripts/cafe-ref/collect.py --full     # 전체 게시글 다시 훑기

하는 일
  1) 게시판 카테고리·게시글 목록을 긁는다
  2) 본문 이미지를 캡처 행 단위로 잘라낸다
  3) 전에 읽은 캡처와 검색창 글자 그림이 똑같으면 중복으로 버린다
  4) 남은 조각을 work/pending 에 넣고, 검색창 띠만 모은 대조표를 work/sheets 에 만든다
  5) work/pending/keywords.json 에 null 칸이 생긴다. 여기를 채우고 apply.py 를 돌린다

본 글 기록(ledger)은 여기서 고치지 않는다. apply.py 가 끝까지 되어야 적힌다. 그래서 판독하기 전에
끊겨도 캡처가 빠지지 않는다. 반영하지 않은 묶음이 남아 있으면 지우지 않고 그 묶음부터 하라고 알린다.

키워드는 캡처 안 검색창에 그려진 글자라 코드로 읽을 수 없다.
대조표(sheets/sheet_NN.png)를 보고 keywords.json 을 채우면 나머지는 전부 자동이다.
"""
import io
import os
import sys
import json
import time
import shutil
import argparse

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import (  # noqa: E402
    WORK, PENDING, SHEETS, BATCH_LEDGER,
    MIN_SRC_W, MIN_SRC_H, text_key, slice_rows,
    list_categories, list_posts, post_meta, get,
    load_ledger, save_ledger,
)

sys.stdout.reconfigure(encoding="utf-8")

# 대조표: 검색창 영역과 한 장당 행 수
STRIP = (24, 6, 660, 78)
ROW_H = 46
PER_SHEET = 22
LABEL_W = 92


def build_sheets(files):
    """검색창 띠만 모아 판독용 대조표를 만든다."""
    shutil.rmtree(SHEETS, ignore_errors=True)
    os.makedirs(SHEETS, exist_ok=True)
    n = 0
    for i in range(0, len(files), PER_SHEET):
        chunk = files[i:i + PER_SHEET]
        sh = Image.new("RGB", (LABEL_W + 640, ROW_H * len(chunk) + 8), "white")
        dr = ImageDraw.Draw(sh)
        for r, name in enumerate(chunk):
            im = Image.open(os.path.join(PENDING, name))
            strip = im.crop(STRIP).resize((640, ROW_H - 6), Image.LANCZOS)
            y = r * ROW_H + 4
            sh.paste(strip, (LABEL_W, y))
            dr.text((6, y + ROW_H // 2 - 10), name.replace(".png", ""), fill="black")
            dr.line([(0, y - 2), (sh.width, y - 2)], fill="#cccccc")
        sh.save(os.path.join(SHEETS, f"sheet_{n:02d}.png"))
        n += 1
    return n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--full", action="store_true", help="이미 훑은 게시글도 다시 처리")
    ap.add_argument("--max-pages", type=int, default=12)
    ap.add_argument("--limit", type=int, default=300,
                    help="한 번에 가져올 최대 조각 수. 판독 부담을 감당할 만큼만 끊어 간다")
    ap.add_argument("--category", default="",
                    help="이 문자열이 들어간 카테고리만 (예: 뷰티)")
    ap.add_argument("--board", default="cafe", choices=["cafe", "allinone"],
                    help="수집할 게시판. allinone 은 인플루언서 배포 (common.py 가 경로를 가른다)")
    ap.add_argument("--max-posts", type=int, default=0,
                    help="카테고리마다 최신 글 몇 건만 볼지 (0 = 전부)")
    ap.add_argument("--per-post", type=int, default=0,
                    help="글 하나에서 고르게 뽑을 조각 수 (0 = 전부)")
    args = ap.parse_args()

    os.makedirs(WORK, exist_ok=True)
    if os.path.exists(os.path.join(PENDING, "keywords.json")):
        print(f"아직 반영하지 않은 묶음이 있습니다 -> {PENDING}")
        print("그 묶음의 판독표를 채우고 apply.py 를 먼저 돌리세요. 새 글은 그다음에 가져옵니다.")
        return
    shutil.rmtree(PENDING, ignore_errors=True)
    os.makedirs(PENDING, exist_ok=True)

    led = load_ledger()
    seen_posts = set() if args.full else set(led["posts"])
    known = set(led["hashes"])
    print(f"전에 읽은 캡처 {len(known)}개")

    cats = list_categories()
    print(f"게시판 카테고리 {len(cats)}개\n")

    fresh, batch = [], {}   # batch: 이번에 처음 본 글자 지문 (순서를 지키려고 dict)
    meta = {}   # 조각 이름 -> {date, post}. allinone 화면이 날짜를 쓴다
    dup_known = dup_batch = 0

    stop = False
    for code, label in cats.items():
        if stop:
            break
        if args.category and args.category not in label:
            continue
        ids = list_posts(code, max_pages=args.max_pages)
        todo = [i for i in ids if i not in seen_posts]
        if args.max_posts:
            todo = todo[:args.max_posts]
        print(f"{label:20} 전체 {len(ids):3}건 / 새 글 {len(todo):3}건")
        for idx in todo:
            try:
                urls, date = post_meta(idx)
            except Exception as e:
                print(f"    {idx} 본문 실패: {e}")
                continue
            whole = True
            for u in urls:
                # 디스크를 거치지 않는다 — 임시파일 쓰기가 간헐적으로 실패한다
                try:
                    im = Image.open(io.BytesIO(get(u, binary=True))).convert("RGB")
                except Exception as e:
                    print(f"    {idx} 그림 실패: {e}")
                    whole = False
                    continue
                if im.width < MIN_SRC_W or im.height < MIN_SRC_H:
                    continue
                rows = slice_rows(im)
                if args.per_post and len(rows) > args.per_post:
                    step = len(rows) / args.per_post
                    rows = [rows[int(i * step)] for i in range(args.per_post)]
                for crop in rows:
                    key = text_key(crop)
                    if key in known:
                        dup_known += 1
                        continue
                    if key in batch:
                        dup_batch += 1
                        continue
                    if key:      # 글자를 못 찾은 조각끼리 같은 것으로 묶이지 않게
                        batch[key] = None
                    name = f"new_{len(fresh) + 1:04d}.png"
                    crop.save(os.path.join(PENDING, name))
                    fresh.append(name)
                    meta[name.replace(".png", "")] = {"date": date, "post": idx}
                    if len(fresh) >= args.limit:
                        break
            # 상한에 걸려 중간에 끊긴 글은 기록하지 않는다 — 다음 실행에서 다시 훑어야 한다
            if len(fresh) >= args.limit:
                print(f"    상한 {args.limit}장 도달 — 여기서 멈춥니다")
                stop = True
                break
            if whole:      # 그림을 하나라도 못 받은 글은 다음에 다시 본다
                led["posts"][idx] = label
            time.sleep(0.7)

    led["hashes"] += batch
    print(f"\n중복 버림 — 전에 읽음 {dup_known}장 / 이번 배치 안 {dup_batch}장")
    print(f"신규 조각 {len(fresh)}장")

    if not fresh:
        save_ledger(led)
        print("\n새로 추가할 캡처가 없습니다.")
        return
    save_ledger(led, BATCH_LEDGER)

    sheets = build_sheets(fresh)
    with open(os.path.join(PENDING, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)

    # 판독표가 있으면 묶음이 다 갖춰진 것으로 보므로 맨 마지막에 쓴다
    kwfile = os.path.join(PENDING, "keywords.json")
    with open(kwfile, "w", encoding="utf-8") as f:
        json.dump({n.replace(".png", ""): None for n in fresh}, f,
                  ensure_ascii=False, indent=1)

    print(f"대조표 {sheets}장 -> {SHEETS}")
    print(f"판독표 -> {kwfile}")
    print("\n다음 순서")
    print("  1) work/sheets/sheet_NN.png 를 보고 keywords.json 의 null 을 모두 채운다")
    print('     버릴 조각은 "" 로 적는다. 검색창이 안 보이는 조각, 그리고 검색어 자체가 업체나')
    print("     시설 이름인 조각이다 (검색창은 가리지 않아 이름이 그대로 보인다)")
    print("  2) python scripts/cafe-ref/apply.py")


if __name__ == "__main__":
    main()

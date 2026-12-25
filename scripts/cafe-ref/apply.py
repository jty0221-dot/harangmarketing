# -*- coding: utf-8 -*-
"""2단계 — 판독한 키워드로 캡처를 사이트에 반영한다.

    python scripts/cafe-ref/apply.py            # 실제 반영
    python scripts/cafe-ref/apply.py --dry-run  # 무엇이 어디로 갈지만 출력

하는 일
  1) work/pending/keywords.json 을 읽는다 ("" 는 버린다. 안 읽은 null 이 남아 있으면 멈춘다)
  2) 키워드로 업종을 판정한다 (classify.py)
  3) 이미 그 업종에 있는 키워드 / 이번 배치 안 중복은 버린다
  4) 남은 캡처를 이름을 가려(mask.py) public/cafe-ref-m 에 다음 번호로 저장 (팔레트 축소로 용량 절감)
  5) app/lib/cafe-distribution.ts 의 keywords 배열에 이어붙인다
  6) 키워드 개수와 캡처 파일이 1:1 로 맞는지 검증한다
  7) 묶음을 닫는다. 이때 처음으로 본 글이 ledger 에 적히고 원본은 work/batch_날짜 로 옮겨진다

REF_TOTAL 이 파생값이라 상세페이지·레퍼런스·서비스목록 본문과
JSON-LD, llms.txt 는 손댈 필요 없이 따라온다.
"""
import os
import sys
import json
import time
import argparse
import collections

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import (  # noqa: E402
    PUBLIC_REF, PUBLIC_DIR, WORK, PENDING, LEDGER, BATCH_LEDGER, TS_FILE, QUANTIZE, BOARD, INF_FILE,
    read_categories, hidden_files, append_keywords, git_state, load_inf,
)
from classify import classify  # noqa: E402

sys.stdout.reconfigure(encoding="utf-8")


def load_batch():
    """판독표를 읽는다. 없거나 아직 안 읽은 칸(null)이 있으면 이유를 알리고 None."""
    path = os.path.join(PENDING, "keywords.json")
    if not os.path.exists(path):
        print("판독표가 없습니다. 먼저 collect.py 를 돌리세요.")
        return None
    with open(path, encoding="utf-8") as f:
        raw = json.load(f)
    unread = [k for k, v in raw.items() if v is None]
    if unread:
        print(f"아직 안 읽은 칸이 {len(unread)}개 있습니다: {', '.join(unread[:5])} ...")
        print('검색어를 적거나, 버릴 조각이면 "" 로 적은 뒤 다시 돌리세요.')
        return None
    return {k: str(v).strip() for k, v in raw.items()}


def mask_batch(words):
    """{조각: 검색어} 의 이름을 가려 {조각: 그림} 으로 돌려준다. 가리지 못한 조각은 빼고 알린다."""
    from mask import mask_files      # --verify 는 pre-push 훅이 부르므로 cv2 없이도 돌아야 한다
    path = {n: os.path.join(PENDING, f"{n}.png") for n in words}
    done = mask_files({path[n]: kw for n, kw in words.items()})
    out = {n: done[p] for n, p in path.items() if done[p] is not None}
    lost = [f"{n} {words[n]}" for n in words if n not in out]
    if lost:
        print(f"이름을 가리지 못해 뺀 캡처 {len(lost)}건: {', '.join(lost)}")
    return out


def settle():
    """묶음을 닫는다. 본 글과 본 캡처는 여기서 처음 ledger 에 적힌다."""
    if os.path.exists(BATCH_LEDGER):
        os.replace(BATCH_LEDGER, LEDGER)
    os.rename(PENDING, os.path.join(WORK, time.strftime("batch_%Y-%m-%d_%H%M%S")))


def verify():
    """키워드 ↔ 캡처 파일 ↔ git 3자 대응 검증.

    돌려주는 값
      total       키워드 총 개수
      missing     데이터가 가리키는데 디스크에 없는 캡처
      orphan      디스크에 있는데 아무 데이터도 안 가리키는 캡처
      uncommitted 디스크에는 있는데 git 에 커밋이 안 된 캡처.
                  로컬에서는 멀쩡해 보이고 배포 화면에서만 빈 칸이 된다.
                  git 을 쓸 수 없으면 None.
    """
    _, blocks = read_categories()
    referenced, missing, hidden = set(), [], hidden_files()
    total = 0
    for slug, b in blocks.items():
        total += len(b["keywords"])
        for i in range(len(b["keywords"])):
            name = f"{b['prefix']}{i + 1:02d}.png"
            if name in hidden:
                continue
            referenced.add(name)
            if not os.path.exists(os.path.join(PUBLIC_REF, name)):
                missing.append((slug, name))
    on_disk = {f for f in os.listdir(PUBLIC_REF) if f.endswith(".png")}
    orphan = sorted(on_disk - referenced)

    committed, _staged = git_state()
    uncommitted = None if committed is None else sorted(referenced - committed)
    return total, missing, orphan, uncommitted


def report_uncommitted(uncommitted):
    """커밋이 빠진 캡처를 접두어별로 묶어 보여주고 git add 명령을 찍는다.

    2026-08-22 배치는 cafe-distribution.ts 만 커밋되고 캡처 277장이 빠져
    사흘 동안 배포 화면이 깨져 있었다. 로컬에는 파일이 있어서
    npm run build 도, 눈으로 보는 확인도 전부 통과했다.
    그래서 '파일이 있나' 가 아니라 '커밋됐나' 를 묻는다.
    """
    if uncommitted is None:
        print("  git 을 쓸 수 없어 커밋 여부는 확인하지 못했습니다.")
        return
    if not uncommitted:
        print("  커밋 안 된 캡처 없음 — 참조하는 캡처가 전부 git 에 있습니다.")
        return

    def num(name):
        return int(name.rsplit("-", 1)[1].split(".")[0])

    groups = collections.defaultdict(list)
    for name in uncommitted:
        groups[name.rsplit("-", 1)[0]].append(name)
    for g in groups.values():          # ref-t-100 < ref-t-99 가 되지 않게 숫자로 정렬
        g.sort(key=num)
    print(f"  커밋 안 된 캡처 {len(uncommitted)}개"
          f" — 이대로 배포하면 배포 화면에서 빈 칸이 됩니다.")
    for prefix in sorted(groups):
        g = groups[prefix]
        print(f"    {g[0]} ~ {g[-1]}  ({len(g)}개)")
    print()
    print("  git add public/cafe-ref-m app/lib/cafe-distribution.ts"
          " scripts/cafe-ref/classify.py")


def verify_inf():
    """allinone 판 3자 대응 검증. 데이터(influencer-ref.json) ↔ 캡처 ↔ git."""
    referenced = {r["file"] for r in load_inf()}
    on_disk = ({f for f in os.listdir(PUBLIC_REF) if f.endswith(".png")}
               if os.path.isdir(PUBLIC_REF) else set())
    committed, _staged = git_state()
    uncommitted = None if committed is None else sorted(referenced - committed)
    return len(referenced), sorted(referenced - on_disk), sorted(on_disk - referenced), uncommitted


def print_inf_verify():
    total, missing, orphan, uncommitted = verify_inf()
    print(f"인플루언서 레퍼런스 {total}개")
    print(f"  없는 캡처 {len(missing)}개 {missing[:5]}")
    print(f"  안 쓰이는 캡처 {len(orphan)}개 {orphan[:5]}")
    if uncommitted:
        print(f"  커밋 안 된 캡처 {len(uncommitted)}개 — 이대로 배포하면 배포 화면에서 빈 칸이 됩니다.")
        print(f"\n  git add {PUBLIC_DIR} app/lib/influencer-ref.json")
    elif uncommitted is not None:
        print("  커밋 안 된 캡처 없음")
    return 1 if (missing or orphan or uncommitted) else 0


def apply_inf(dry_run):
    """allinone 반영. 업종 판정은 카페와 같은 classify 를 쓰고, 데이터는 JSON 맨 앞(최신)에 붙인다."""
    raw = load_batch()
    if raw is None:
        return 1
    with open(os.path.join(PENDING, "meta.json"), encoding="utf-8") as f:
        meta = json.load(f)
    data = load_inf()
    have = {r["keyword"] for r in data}
    last = max([int(r["file"][4:-4]) for r in data] or [0])

    # 같은 검색어가 둘이면 가릴 수 있는 쪽을 쓰도록 고르기 전에 가려 본다
    want = {n: kw for n, kw in raw.items() if kw and kw not in have}
    masked = want if dry_run else mask_batch(want)
    rows, dup = [], 0
    for name in sorted(raw):
        kw = raw[name]
        if not kw or name in want and name not in masked:
            continue
        if kw in have:
            dup += 1
            continue
        have.add(kw)
        rows.append((name, kw, classify(kw), meta.get(name, {}).get("date", "")))
    blank = sum(1 for v in raw.values() if not v)
    print(f"판독표 {len(raw)}건 — 빈 칸 {blank}건(버림) / 겹쳐 버림 {dup}건 / 실제 추가 {len(rows)}건")
    for slug, n in collections.Counter(r[2] for r in rows).most_common():
        print(f"  {slug:14} +{n}")
    if dry_run:
        return 0
    if not rows:
        settle()
        return 0

    os.makedirs(PUBLIC_REF, exist_ok=True)
    added = []
    for i, (name, kw, slug, date) in enumerate(rows):
        fname = f"inf-{last + i + 1:03d}.png"
        im = masked[name]
        im.quantize(colors=QUANTIZE, method=Image.MEDIANCUT).save(
            os.path.join(PUBLIC_REF, fname), optimize=True)
        added.append({"file": fname, "keyword": kw, "category": slug, "date": date,
                      "w": im.width, "h": im.height})
    data = sorted(added + data, key=lambda r: r["date"], reverse=True)
    with open(INF_FILE, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")
    settle()
    print()
    return print_inf_verify()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--verify", action="store_true",
                    help="반영은 하지 않고 데이터·캡처·git 대응만 점검한다")
    ap.add_argument("--board", default="cafe", choices=["cafe", "allinone"])
    args = ap.parse_args()

    if BOARD == "allinone":
        if args.verify:
            return print_inf_verify()
        return apply_inf(args.dry_run)

    if args.verify:
        total, missing, orphan, uncommitted = verify()
        print(f"키워드 {total}개")
        print(f"  없는 캡처 {len(missing)}개 {missing[:5]}")
        print(f"  안 쓰이는 캡처 {len(orphan)}개 {orphan[:5]}")
        report_uncommitted(uncommitted)
        # 커밋 누락은 배포 사고다. 여기서는 통과시키지 않는다.
        return 1 if (missing or orphan or uncommitted) else 0

    raw = load_batch()
    if raw is None:
        return 1
    pending = {k: v for k, v in raw.items() if v}
    print(f"판독표 {len(raw)}건 — 채워진 것 {len(pending)}건 / 빈 칸 {len(raw) - len(pending)}건(버림)")

    src, blocks = read_categories()
    print(f"현재 업종 {len(blocks)}개 / 키워드 {sum(len(b['keywords']) for b in blocks.values())}개\n")

    # 같은 검색어가 둘이면 가릴 수 있는 쪽을 쓰도록 고르기 전에 가려 본다
    want = {n: kw for n, kw in pending.items()
            if kw not in blocks.get(classify(kw), {"keywords": ()})["keywords"]}
    masked = want if args.dry_run else mask_batch(want)

    additions = collections.defaultdict(list)   # slug -> [keyword]
    files = collections.defaultdict(list)       # slug -> [pending 파일명]
    dup_existing = dup_batch = unknown = 0

    for name in sorted(pending):
        if name in want and name not in masked:
            continue
        kw = pending[name]
        slug = classify(kw)
        if slug not in blocks:
            print(f"  경고: 알 수 없는 업종 {slug} ({kw})")
            unknown += 1
            continue
        if kw in blocks[slug]["keywords"]:
            dup_existing += 1
            continue
        if kw in additions[slug]:
            dup_batch += 1
            continue
        additions[slug].append(kw)
        files[slug].append(name)

    added = sum(len(v) for v in additions.values())
    print(f"기존과 겹쳐 버림 {dup_existing}건 / 배치 안 중복 {dup_batch}건 / 업종 불명 {unknown}건")
    print(f"실제 추가 {added}건\n")
    if unknown:
        print("업종을 못 정한 키워드가 있습니다. classify.py 를 고친 뒤 다시 돌리세요. 아무것도 넣지 않았습니다.")
        return 1
    if not added:
        if not args.dry_run:
            settle()
        return 0

    for slug in sorted(additions, key=lambda s: -len(additions[s])):
        before = len(blocks[slug]["keywords"])
        print(f"  {slug:14} {before:4} -> {before + len(additions[slug]):4}  (+{len(additions[slug])})")

    if args.dry_run:
        print("\n--dry-run 이므로 아무것도 바꾸지 않았습니다.")
        return 0

    # 이미지 저장
    for slug, names in files.items():
        prefix = blocks[slug]["prefix"]
        start = len(blocks[slug]["keywords"])
        for i, name in enumerate(names):
            dst = os.path.join(PUBLIC_REF, f"{prefix}{start + i + 1:02d}.png")
            masked[name].quantize(colors=QUANTIZE, method=Image.MEDIANCUT).save(dst, optimize=True)

    # 데이터 파일 갱신
    with open(TS_FILE, "w", encoding="utf-8", newline="") as f:
        f.write(append_keywords(src, blocks, additions))

    total, missing, orphan, uncommitted = verify()
    print(f"\n키워드 {total}개")
    print(f"  없는 캡처 {len(missing)}개 {missing[:5]}")
    print(f"  안 쓰이는 캡처 {len(orphan)}개 {orphan[:5]}")
    if missing or orphan:
        print("\n검증 실패 — git checkout 으로 되돌리고 원인을 확인하세요.")
        return 1

    settle()
    print("\n반영 완료. npm run build 로 확인하고 아래를 커밋하세요.")
    report_uncommitted(uncommitted)
    return 0


if __name__ == "__main__":
    sys.exit(main())

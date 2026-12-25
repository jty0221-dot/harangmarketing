# -*- coding: utf-8 -*-
"""캡처에서 이름을 가린다. 검색창 · 탭 · 제목 속 검색어만 남기고 나머지는 막대와 회색 칸으로 덮는다.

무엇을 가릴지가 아니라 무엇을 남길지를 정한다. 새 캡처에는 처음 보는 가게 이름이 계속 나와서
이름 목록으로는 막을 수 없다. 사진도 간판과 얼굴을 자동으로 가려낼 수 없어 전부 덮는다.
덮은 뒤에 짙은 글자가 남았거나 제목에 검색어가 하나도 안 남은 캡처는 쓰지 않는다 (None).

화면 나누기와 막대 모양은 2026-12-25 에 공개 캡처 2,426장을 가린 도구를 옮긴 것이다.
검색창의 검색어는 그대로 보인다. 검색어 자체가 업체 이름인 캡처는 판독할 때 버려야 한다.
"""
import collections
import difflib
import os
import subprocess
import tempfile

import cv2
import numpy as np
from PIL import Image

BAR = (238, 231, 226)     # 글자 자리 막대 (BGR)
TILE = (243, 239, 235)    # 사진 자리 칸
HERE = os.path.dirname(os.path.abspath(__file__))
OCR_ROW, OCR_ROWS, OCR_W = 84, 30, 1500    # 제목 줄을 쌓아 읽는 판의 줄 높이 · 줄 수 · 폭


def _runs(on, gap=0):
    """참인 구간 [시작, 끝) 목록. gap 이하로 떨어진 구간은 붙인다."""
    out, start = [], None
    for i, v in enumerate(list(on) + [False]):
        if v and start is None:
            start = i
        elif not v and start is not None:
            if out and start - out[-1][1] <= gap:
                out[-1][1] = i
            else:
                out.append([start, i])
            start = None
    return out


def _header(im):
    """(검색창 첫 줄, 끝 줄, 탭 줄 끝 줄). 탭 줄이 없으면 맨 뒤가 0, 검색창이 없으면 모두 0."""
    w = im.shape[1]
    b, g, r = (im[:130, :90, k].astype(int) for k in range(3))
    light = im[:150].min(2).astype(int)
    logo = np.where(((g > 150) & (r < 115) & (b < 175) & (g - r > 80) & (g - b > 25)).sum(1) > 6)[0]
    if len(logo) and logo[0] < 6:      # 위에 붙어 온 앞 캡처의 끝자락
        logo = logo[logo > 8]
    if not len(logo):
        return 0, 0, 0
    first, last = _runs(np.isin(np.arange(130), logo), 2)[0]
    mid = (first + last - 1) // 2
    pill = [236 <= np.median(row) <= 252 for row in light[:, w // 3:w * 2 // 3]]
    start = end = mid
    while start > 0 and pill[start - 1]:
        start -= 1
    while end + 1 < len(pill) and pill[end + 1]:
        end += 1
    start = start if mid - start <= 46 else max(0, first - 14)
    bar = (end if end - mid <= 46 else last + 15) + 2

    # 탭은 왼쪽 끝부터 여러 낱말이 늘어선 줄이다. 카페 이름 줄을 탭으로 보면 이름이 샌다
    dark = (light[bar:bar + 52] < 172).astype(np.uint8)
    dark[dark.sum(1) > w * .5] = 0
    dark &= 1 - cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((1, 60), np.uint8))
    rows = _runs(dark[:, 8:int(w * .82)].sum(1) > 14, 1)
    if not rows:
        return start, bar, 0
    y0, y1 = rows[0]
    cols = np.where(dark[y0:y1, 8:int(w * .86)].any(0))[0]
    tabs = (7 <= y1 - y0 <= 27 and len(cols) >= 40 and cols[0] < 52 and cols[-1] > 520
            and (np.diff(cols) >= 9).sum() >= 6)
    return start, bar, bar + y1 + 6 if tabs else 0


def _photos(im, top):
    """사진 자리 [x0, y0, x1, y1]. 글자는 얇아서 열림 연산에 지워지고 큰 덩어리만 남는다."""
    h, w = im.shape[:2]
    light = im.min(2)
    solid = ((light < 232) | (im.max(2).astype(int) - light > 12)).astype(np.uint8)
    solid[:top] = 0
    solid = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    solid = cv2.morphologyEx(solid, cv2.MORPH_OPEN, np.ones((25, 25), np.uint8))
    out = []
    for x, y, ww, hh, area in cv2.connectedComponentsWithStats(solid)[2][1:].tolist():
        if ww < 40 or hh < 34 or area <= .55 * ww * hh:
            continue
        if (x <= 2 or x + ww >= w - 2) and np.std(im[y:y + hh, x:x + ww]) < 9:
            continue      # 회색 여백 기둥
        # 붙어 있는 사진을 한 장씩 나눈다
        body = light[y + 4:y + hh - 4, x:x + ww]
        cut = [0] + [(a + b) // 2 for a, b in _runs((body >= 238).mean(0) > .93)
                     if 24 < (a + b) / 2 < ww - 24] + [ww]
        if len(cut) == 2 and ww > 2.4 * hh:
            n = max(2, round(ww / hh / 1.23))
            cut = [round(i * ww / n) for i in range(n + 1)]
        out += [[x + a, y, x + b, y + hh] for a, b in zip(cut, cut[1:]) if b - a > 14]
    return out


def _titles(im, top, photos):
    """첫 글의 제목 줄들. 줄 전체가 파란(또는 방문한 링크의 보라) 글자일 때만 제목으로 본다."""
    b, g, r = (im[..., k].astype(int) for k in range(3))
    light = im.min(2)
    blue = (((b - r > 85) & (r < 110) & (b > 120) & (g < 185))
            | ((b - g > 60) & (r - g > 28) & (b > 110) & (r < 190)))
    blue[:top] = False
    for x0, y0, x1, y1 in photos:
        blue[y0:y1, max(0, x0 - 3):x1 + 3] = False
    lines = []
    for y0, y1 in _runs(blue.sum(1) >= 6, 1):
        cols = np.where(blue[y0:y1].any(0))[0]
        if y1 - y0 < 9 or len(cols) < 24:
            continue
        x0, x1 = int(cols[0]), int(cols[-1]) + 1
        part, ink = blue[y0:y1, x0:x1], light[y0:y1, x0:x1] < 150
        if part.sum() < max(90, .055 * part.size) or (ink & part).sum() < .5 * ink.sum():
            continue
        if y1 - y0 >= 22 and x1 - x0 < 1.6 * (y1 - y0):
            continue      # 카페 아이콘
        lines.append([x0, y0, x1, y1])
    title = lines[:1]
    for t in lines[1:]:
        up = title[-1]
        if t[1] - up[3] > max(11, (up[3] - up[1]) * .75) or abs(t[0] - title[0][0]) >= 14:
            break
        title.append(t)
    return title


def split(im):
    """캡처를 (남길 머리 (첫 줄, 끝 줄), 제목 줄들, 사진들) 로 나눈다."""
    start, bar, tabs = _header(im)
    photos = _photos(im, tabs or bar)
    title = _titles(im, tabs or bar, photos)
    # 제목에 바짝 붙은 줄은 탭이 아니라 카페 이름 줄이다
    top = tabs if tabs and not (title and title[0][1] - tabs < 28) else bar
    return (start, top), title, photos


def _box(im, x0, y0, x1, y1, color, r):
    """모서리가 둥근 칸."""
    x0, y0, x1, y1 = (int(round(v)) for v in (x0, y0, x1, y1))
    if x1 - x0 < 2 or y1 - y0 < 2:
        return
    r = min(r, (y1 - y0) // 2, (x1 - x0) // 2)
    cv2.rectangle(im, (x0 + r, y0), (x1 - 1 - r, y1 - 1), color, -1)
    cv2.rectangle(im, (x0, y0 + r), (x1 - 1, y1 - 1 - r), color, -1)
    for cx in (x0 + r, x1 - 1 - r):
        for cy in (y0 + r, y1 - 1 - r):
            cv2.circle(im, (cx, cy), r, color, -1, cv2.LINE_AA)


def _text_rows(ink):
    """글자 덩어리를 같은 높이의 줄로 묶는다 → [(가운데 y, 높이, 덩어리들)]."""
    wide = cv2.copyMakeBorder(ink, 0, 0, 12, 12, cv2.BORDER_CONSTANT)
    wide = cv2.morphologyEx(wide, cv2.MORPH_CLOSE, np.ones((3, 9), np.uint8))[:, 12:-12]
    blobs = [(x, y, x + w, y + h) for x, y, w, h, area in cv2.connectedComponentsWithStats(wide)[2][1:].tolist()
             if area >= 18 and 4 <= h <= 64 and w >= 3]
    rows = []
    for c in sorted(blobs, key=lambda c: c[1] + c[3]):
        mid, h = (c[1] + c[3]) / 2, c[3] - c[1]
        row = next((r for r in rows[::-1] if abs(r[0] - mid) < max(5, r[1] * .36)
                    and abs(h - r[1]) <= max(9, r[1] * .7)), None)
        if row is None:
            row = [mid, h, []]
            rows.append(row)
        row[2].append(c)
        row[0] = float(np.median([(a[1] + a[3]) / 2 for a in row[2]]))
        row[1] = float(np.median([a[3] - a[1] for a in row[2]]))
    return rows


def cover(im, head, title, photos, words):
    """가린 그림. words 는 제목 줄마다 [(x, 폭, 남길 부분 (시작, 끝) 비율 또는 None)]. 글자가 남으면 None."""
    h, w = im.shape[:2]
    start, top = head
    base = im.copy()
    base[:top] = 255
    for x0, y0, x1, y1 in photos:
        base[max(0, y0 - 2):y1 + 2, max(0, x0 - 2):x1 + 2] = 255
    # 글자를 지운 바탕 : 글자보다 큰 창에서 가장 밝은 색
    pad = cv2.copyMakeBorder(base, 40, 40, 40, 40, cv2.BORDER_REPLICATE)
    bg = cv2.morphologyEx(pad, cv2.MORPH_CLOSE, np.ones((39, 39), np.uint8))[40:-40, 40:-40].copy()
    ink = (np.abs(base.astype(int) - bg).max(2) > 20).astype(np.uint8)
    ink[:top] = 0
    rules = (cv2.morphologyEx(ink, cv2.MORPH_OPEN, np.ones((1, 70), np.uint8))
             | cv2.morphologyEx(ink, cv2.MORPH_OPEN, np.ones((44, 1), np.uint8)))
    ink[cv2.dilate(rules, np.ones((3, 3), np.uint8)) > 0] = 0      # 구분선은 막대로 만들지 않는다

    out = bg.copy()
    out[:start] = 255      # 검색창 위에는 앞 캡처의 사진이나 글자가 조금씩 붙어 온다
    out[start:top] = im[start:top]
    for mid, row_h, blobs in _text_rows(ink):
        half = max(5, min(row_h, 22) * .36)
        for x0, y0, x1, y1 in blobs:
            ww, hh = x1 - x0, y1 - y0
            if hh >= 17 and .72 < ww / hh < 1.4:
                cv2.circle(out, ((x0 + x1) // 2, (y0 + y1) // 2), max(ww, hh) // 2, BAR, -1, cv2.LINE_AA)
            elif ww >= 5:
                _box(out, x0, mid - half, x1, mid + half, BAR, 4)
    for x0, y0, x1, y1 in photos:
        _box(out, x0, y0, x1, y1, TILE, 8)

    # 아래 끝에 걸려 윗부분만 보이는 사진 줄
    left, right = int(w * .2126), int(w * .7935)
    busy = (np.abs(im[:, left:right].astype(int) - 255).max(2) > 38).mean(1) >= .35
    tail = [r for r in _runs(busy) if r[1] > h - 12]
    if tail and 6 <= tail[0][1] - tail[0][0] <= 60 and not any(p[3] > tail[0][0] + 4 for p in photos):
        y = max(top, tail[0][0] - 3)
        out[y:, left - 4:right + 6] = bg[max(0, y - 6), left + 2]
        for x in range(left, right, 88):
            _box(out, x, y + 3, min(x + 82, right), h + 14, TILE, 8)

    kept = np.zeros((h, w), bool)
    for (x0, y0, x1, y1), line in zip(title, words):
        a, b = max(top, y0 - 4), min(h, y1 + 5)
        out[a:b, max(0, x0 - 6):x1 + 10] = bg[a:b, max(0, x0 - 6):x1 + 10]
        if not line:
            _box(out, x0, y0 + 1, x1, y1 - 1, BAR, 4)
        for x, ww, keep in line:
            c, d = (x + round(ww * f) for f in keep) if keep else (x, x)
            if x < c - 3:
                _box(out, x, y0 + 1, c - 2, y1 - 1, BAR, 4)
            if d + 3 < x + ww:
                _box(out, d + 2 if keep else x, y0 + 1, x + ww, y1 - 1, BAR, 4)
            if keep:
                # 낱말이 끝나는 쪽은 획이 잘리지 않게 2px 넉넉히, 가린 글자와 맞닿은 쪽은 딱 맞게
                c, d = max(0, c - 2 if c == x else c), min(w, d + 2 if d == x + ww else d)
                out[a:b, c:d] = im[a:b, c:d]
                kept[a:b, c:d] = True
    if not kept.any():
        return None
    lum, sat = out @ np.array([.114, .587, .299]), out.max(2).astype(int) - out.min(2)
    dark = ((lum < 165) | ((sat > 70) & (lum < 215))) & ~kept
    dark[:top + 1] = False
    blobs = cv2.connectedComponentsWithStats(cv2.dilate(dark.astype(np.uint8), np.ones((3, 9), np.uint8)))[2][1:]
    return None if any(a > 60 and bw >= 10 and bh >= 7 for _, _, bw, bh, a in blobs) else out


# 글자 인식이 자주 헷갈리는 첫소리를 한쪽으로 모은다 (천 → 전, 철 → 절, 톱 → 돕, 애 → 매)
SOUND = {14: 12, 15: 0, 16: 3, 17: 7, 11: 6}      # ㅊ→ㅈ ㅋ→ㄱ ㅌ→ㄷ ㅍ→ㅂ ㅇ→ㅁ


def _fold(s):
    out = []
    for c in s.lower():
        n = ord(c) - 0xAC00
        out.append(chr(0xAC00 + SOUND.get(n // 588, n // 588) * 588 + n % 588) if 0 <= n < 11172 else c)
    return "".join(out)


def _visible(word, keyword):
    """낱말에서 검색어와 이어서 두 글자 이상 겹치는 가장 긴 부분 (시작, 끝). 폭을 1 로 본 비율이고 없으면 None."""
    kw = "".join(c for c in _fold(keyword) if c.isalnum())
    m = difflib.SequenceMatcher(None, _fold(word), kw, autojunk=False).find_longest_match()
    if m.size < 2:
        return None
    width = [1 if c >= "가" else .58 if c.isalnum() else .35 for c in word]
    total = sum(width)
    return sum(width[:m.a]) / total, sum(width[:m.a + m.size]) / total


def _read(lines):
    """제목 줄 그림들을 윈도우 글자 인식으로 읽어 줄마다 [(x, 폭, 낱말)] 을 돌려준다. 못 쓰는 컴퓨터면 멈춘다."""
    got = [[] for _ in lines]
    with tempfile.TemporaryDirectory() as tmp:
        scale = []
        for s in range(0, len(lines), OCR_ROWS):
            sheet = np.full((OCR_ROW * OCR_ROWS, OCR_W, 3), 255, np.uint8)
            for i, q in enumerate(lines[s:s + OCR_ROWS]):
                k = min(2.2 if q.shape[0] < 32 else 1.7, (OCR_W - 40) / q.shape[1])
                q = cv2.resize(q, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)[:OCR_ROW - 14]
                sheet[i * OCR_ROW + 7:i * OCR_ROW + 7 + q.shape[0], 20:20 + q.shape[1]] = q
                scale.append(k)
            Image.fromarray(sheet[:, :, ::-1]).save(os.path.join(tmp, f"{s // OCR_ROWS:04d}.png"))
        out = os.path.join(tmp, "words.tsv")
        subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
                        os.path.join(HERE, "ocr.ps1"), "-Dir", tmp, "-Out", out], check=True)
        with open(out, encoding="utf-8-sig") as f:
            for row in f:
                sheet, x, y, ww, hh, word = row.rstrip("\n").split("\t")
                n = int(sheet) * OCR_ROWS + (int(y) + int(hh) // 2) // OCR_ROW
                if n < len(lines):
                    got[n].append((round((int(x) - 20) / scale[n]), round(int(ww) / scale[n]), word))
    return got


def mask_files(items):
    """{캡처 경로: 검색어} → {캡처 경로: 가린 그림}. 쓰면 안 되는 캡처는 None."""
    def load(p):
        with Image.open(p) as im:
            return np.asarray(im.convert("RGB"))[:, :, ::-1].copy()

    parts, lines, owner = {}, [], []
    for p in items:
        im = load(p)
        parts[p] = split(im)
        for x0, y0, x1, y1 in parts[p][1]:
            lines.append(im[max(0, y0 - 4):y1 + 4, max(0, x0 - 4):x1 + 8])
            owner.append((p, max(0, x0 - 4)))
    words = collections.defaultdict(list)
    for (p, x0), line in zip(owner, _read(lines) if lines else []):
        words[p].append([(x0 + x, ww, _visible(t, items[p])) for x, ww, t in line])
    out = {}
    for p, (head, title, photos) in parts.items():
        im = cover(load(p), head, title, photos, words[p]) if head[1] and title else None
        out[p] = None if im is None else Image.fromarray(im[:, :, ::-1])
    return out

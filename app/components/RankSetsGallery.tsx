'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, X, ZoomIn } from 'lucide-react';
import { RANK_LINES, RANK_SETS, type RankSet } from '../lib/rank-sets';

type SetItem = RankSet;

// 올리기 어려운 업종을 앞에 둔다 (2026-12-23 대표 지시 '어렵게 띄는것들 맛집, 치과, 피부과, 카페 이런것들 전부 앞쪽으로 땡겨줘')
const FRONT = ['맛집', '치과', '피부과', '카페'];
const front = (kind: string) => (FRONT.includes(kind) ? FRONT.indexOf(kind) : FRONT.length);
const SETS = RANK_SETS;   // 병 · 의원 세트를 낼지는 lib/rank-sets.ts 한 곳에서 정한다
const FIRST = 6;

/**
 * 순위 추적 화면 세트 모음. 영상(RankSetsFilm)과 같은 캡처를 세트째 한 장씩 보여 준다.
 *
 * 그림과 목록은 홈페이지공장\시네틱\harang-rank-wall 의 `wall_film.py --export-site` 가 만든다. 손으로 고치지 않는다.
 * 순위 숫자를 글자로 적는 것은 화소와 대조해 둔 세트(rank 가 있는 세트)뿐이다. 나머지는 그림만 보여 준다.
 * 측정 일자는 글로 적지 않는다 (2026-12-23 대표 지시 '일자는 굳이 남기지 말고'). 추적 화면 그림 안의 날짜 줄은 화면 그대로다.
 * 지역 · 주소 · 업체 이름은 받은 캡처에서 이미 가려져 있다.
 */
export default function RankSetsGallery() {
  const [kind, setKind] = useState('전체');
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<SetItem | null>(null);

  const kinds = useMemo(() => {
    const count = new Map<string, number>();
    for (const s of SETS) count.set(s.kind, (count.get(s.kind) ?? 0) + 1);
    return [...count].sort((a, b) => front(a[0]) - front(b[0]) || b[1] - a[1]);
  }, []);

  // 순위를 글자로 적어 둔 세트가 먼저 보이고, 그 안에서는 올리기 어려운 업종이 먼저 보이게 한다
  const list = useMemo(
    () => SETS.filter((s) => kind === '전체' || s.kind === kind)
      .sort((a, b) => Number(!!b.rank) - Number(!!a.rank) || front(a.kind) - front(b.kind)),
    [kind],
  );
  const shown = all || kind !== '전체' ? list : list.slice(0, FIRST);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);

  const chip = (name: string, n: number) => (
    <button
      key={name}
      type="button"
      aria-pressed={kind === name}
      onClick={() => setKind(name)}
      className={`shrink-0 min-h-11 md:min-h-9 rounded-full px-3.5 text-sm font-semibold transition-colors ${
        kind === name ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-400'
      }`}
    >
      {name} <span className="tabular-nums opacity-70">{n}</span>
    </button>
  );

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap [scrollbar-width:none]">
        {chip('전체', SETS.length)}
        {kinds.map(([name, n]) => chip(name, n))}
      </div>

      <ul className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {shown.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => setOpen(s)}
              className="group block w-full text-left rounded-2xl border border-gray-200 bg-white p-3 md:p-4 shadow-sm hover:border-[var(--w-primary)] transition-colors"
              aria-label={`${s.kind} 순위 추적 화면 크게 보기`}
            >
              <div className="flex items-center justify-between gap-3 mb-2.5">
                <span className="text-sm font-bold text-gray-900">
                  <span className="text-gray-400">00</span>{s.kind}
                </span>
                {s.rank ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold tabular-nums text-gray-500">
                    {s.rank[0]}위
                    <ArrowRight size={14} strokeWidth={2.5} className="text-[var(--w-primary)]" />
                    <span className="text-[var(--w-primary)]">{s.rank[1]}위</span>
                  </span>
                ) : (
                  <ZoomIn size={16} strokeWidth={2.5} className="text-gray-400 group-hover:text-[var(--w-primary)]" />
                )}
              </div>
              <div className="overflow-hidden rounded-lg border border-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element -- 캡처 글자가 작아 다시 압축하면 번진다. 만든 크기 그대로 쓴다 */}
                <img src={s.src} width={s.w} height={s.h} loading="lazy" decoding="async" alt={`${s.kind} 검색어의 날짜별 네이버 플레이스 순위 추적 화면`} className="block w-full h-auto" />
              </div>
            </button>
          </li>
        ))}
      </ul>

      {!all && kind === '전체' && list.length > FIRST && (
        <div className="mt-5 text-center">
          <button type="button" onClick={() => setAll(true)} className="w-btn w-btn-secondary min-h-11">
            추적 화면 {SETS.length}세트 모두 보기
          </button>
        </div>
      )}

      <p className="mt-4 text-xs leading-relaxed text-gray-500">
        날짜와 순위는 추적 화면 그대로이고 {RANK_LINES.hidden}. 같은 매장을 다른 검색어로 잰 세트가 섞여 있어 세트 수는 매장 수와 다릅니다.
        개별 매장의 측정 사례이며 결과는 매장마다 다릅니다.
      </p>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${open.kind} 순위 추적 화면`}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-3 md:p-8"
          onClick={() => setOpen(null)}
        >
          <div className="w-full max-w-6xl rounded-2xl bg-white p-3 md:p-5 shadow-sm" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 mb-3">
              <p className="text-base md:text-lg font-bold text-gray-900">
                <span className="text-gray-400">00</span>{open.kind}
                {open.rank && (
                  <span className="ml-3 text-sm font-semibold tabular-nums text-gray-500">
                    {open.rank[0]}위에서 <span className="text-[var(--w-primary)]">{open.rank[1]}위</span>
                  </span>
                )}
              </p>
              <button type="button" onClick={() => setOpen(null)} aria-label="닫기" autoFocus className="w-11 h-11 shrink-0 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                <X size={18} strokeWidth={2.5} />
              </button>
            </div>
            <div className="overflow-x-auto rounded-lg border border-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={open.src} width={open.w} height={open.h} alt={`${open.kind} 검색어의 날짜별 네이버 플레이스 순위 추적 화면`} className="block h-auto w-full min-w-[860px]" />
            </div>
            <p className="mt-2 text-xs text-gray-500 md:hidden">옆으로 밀어 날짜별 순위를 볼 수 있습니다.</p>
          </div>
        </div>
      )}
    </div>
  );
}

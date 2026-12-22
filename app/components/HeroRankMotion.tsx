'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import styles from '../home.module.css';

/** 화면에 적는 값은 전부 순위 기록 파일에서 온 그대로다. 여기서 숫자를 만들지 않는다. */
export type RankMotionCase = {
  id: string;
  link: string;
  industry: string;
  store: string;
  keyword: string;
  volume: string;
  /** 시작 표기. `미노출` 또는 `12위` */
  start: string;
  from: number;
  to: number;
  days: number;
  asOf: string;
};

// 기록 하나의 박자(ms). 0 바뀜 · 500 오름 · 1700 도착 테두리 · 4600 사라짐 · 5000 다음 기록
const CLIMB = 500;
const ARRIVE = 1700;
const LEAVE = 4600;
const NEXT = 5000;
const PITCH = 28; // 목록 한 줄 간격(px). home.module.css 의 .rankList 높이와 같이 움직인다
// 다른 매장 자리의 막대 길이(%). 이름 없는 자리 표시일 뿐 값이 아니다
const BARS = [78, 60, 88, 54, 70];

const cls = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

// 시작이 `미노출` 처럼 글자로 적힌 기록은 숫자를 굴리지 않는다. 기록 파일이 화면에 적지 말라고 한 from 숫자가 보이면 안 된다
const rolls = (c: RankMotionCase) => c.start === `${c.from}위`;

/**
 * 순위 기록을 차례로 넘기는 박자. running 은 영상이 도는 동안만 true 다
 * (영상은 화면 밖 · 숨은 탭 · 일시정지에서 멈추므로 모션도 같이 멈춘다).
 * 멈춰 있을 때는 지금 기록의 도착 상태를 그대로 보여 준다.
 */
export function useRankCycle(count: number, running: boolean) {
  // step: -1 아직 돌지 않음 · 0~3 박자
  const [s, setS] = useState({ i: 0, n: 0, step: -1 });

  useEffect(() => {
    if (count < 1) return;
    // 움직임 줄이기 · 데이터 절약에서는 영상이 돌지 않아 running 이 켜지지 않는다. 그래도 한 번 더 막아 둔다
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!running || saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timers: number[] = [];
    const beat = () => {
      setS(p => ({ i: p.step < 0 ? 0 : (p.i + 1) % count, n: p.n + 1, step: 0 }));
      timers = [
        window.setTimeout(() => setS(p => ({ ...p, step: 1 })), CLIMB),
        window.setTimeout(() => setS(p => ({ ...p, step: 2 })), ARRIVE),
        window.setTimeout(() => setS(p => ({ ...p, step: 3 })), LEAVE),
        window.setTimeout(beat, NEXT),
      ];
    };
    const first = window.setTimeout(beat, 0);
    return () => {
      window.clearTimeout(first);
      timers.forEach(t => window.clearTimeout(t));
    };
  }, [count, running]);

  const still = !running || s.step < 0;
  return { i: s.i, n: s.n, step: still ? 2 : s.step, still };
}

export type RankCycle = ReturnType<typeof useRankCycle>;

/** 시작 순위에서 도착 순위로 굴러 내려가는 숫자. 박자마다 새로 만들어져 늘 시작 순위에서 출발한다. */
function Roll({ from, to, go, ms = 900 }: { from: number; to: number; go: boolean; ms?: number }) {
  const [n, setN] = useState(from);
  useEffect(() => {
    if (!go) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      setN(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [go, from, to, ms]);
  return <>{n}</>;
}

/**
 * 첫 화면 왼쪽 순위 기록 줄. 여덟 건을 같은 칸에 겹쳐 두고 지금 것만 보이게 해서
 * 기록이 바뀌어도 아래 단추가 밀리지 않는다. 바뀌는 글이라 aria-live 는 달지 않는다.
 */
export function RankProof({ cases, cycle }: { cases: RankMotionCase[]; cycle: RankCycle }) {
  const { i, n, step, still } = cycle;
  return (
    <Link className={styles.proof} href={cases[i].link}>
      {cases.map((c, idx) => {
        const on = idx === i;
        return (
          <span
            key={on ? `on-${n}` : c.id}
            className={cls(styles.proofItem, on && styles.proofOn, on && still && styles.proofStill, on && !still && step === 3 && styles.proofLeave)}
            aria-hidden={on ? undefined : true}
          >
            <span>네이버 플레이스 순위 사례 · {c.industry} (지역 비공개)</span>
            <strong>
              {/* strong 이 flex 라서 글자를 한 덩어리로 묶는다. 안 묶으면 숫자 앞뒤로 틈이 벌어진다 */}
              <span>{c.start}에서 <span className="w-num">{on && !still && rolls(c) ? <Roll from={c.from} to={c.to} go={step >= 1} /> : c.to}</span>위 ({c.days}일)</span>
              <ArrowUpRight size={21} />
            </strong>
            <small>{c.asOf} 측정 · 개별 사례로 결과는 매장마다 다릅니다.</small>
          </span>
        );
      })}
    </Link>
  );
}

/**
 * 영상 오른쪽 아래 흰 카드. 검색 결과 목록에서 기록 속 매장 줄이 올라가는 모습을 보여 준다.
 * 같은 내용이 왼쪽 링크에 글로 있어서 카드는 보조 기술에 읽히지 않게 한다.
 */
export function RankCard({ item, cycle, hidden }: { item: RankMotionCase; cycle: RankCycle; hidden: boolean }) {
  const { n, step, still } = cycle;
  const arrived = step >= 1;
  // 숫자를 굴리지 않는 기록은 줄이 제자리에 닿은 뒤에 도착 순위로 바꾼다
  const ranked = rolls(item) ? arrived : step >= 2;
  return (
    <div className={cls(styles.rankCard, hidden && styles.rankOff, still && styles.rankStill)} aria-hidden="true">
      <div key={n} className={cls(styles.rankBody, !still && step === 3 && styles.rankLeave)}>
        <p className={styles.rankQuery}>
          <Search size={15} />
          <b>{item.keyword}</b>
          {item.volume && <span>{item.volume} 검색</span>}
        </p>
        <div className={styles.rankList}>
          {BARS.map((width, r) => {
            // 우리 줄이 들어온 자리부터 아래 줄은 한 칸씩 내려가고, 5위 밖으로 밀린 줄은 사라진다
            const slot = arrived && r + 1 >= item.to ? r + 1 : r;
            return <i key={r} style={{ width: `${width}%`, transform: `translateY(${slot * PITCH}px)`, opacity: slot > 4 ? 0 : 1 }} />;
          })}
          {BARS.map((_, r) => <em key={r} style={{ top: r * PITCH }}>{r + 1}</em>)}
          <span
            className={cls(styles.rankOurs, !still && step === 2 && styles.rankLit)}
            style={{ transform: `translateY(${arrived ? (item.to - 1) * PITCH : 5 * PITCH + 6}px)` }}
          >
            <b className="w-num">
              {ranked ? <>{still || !rolls(item) ? item.to : <Roll from={item.from} to={item.to} go ms={1200} />}위</> : item.start}
            </b>
            {item.store}
          </span>
        </div>
        <p className={styles.rankFoot}>{item.days}일 · {item.asOf} 측정</p>
      </div>
    </div>
  );
}

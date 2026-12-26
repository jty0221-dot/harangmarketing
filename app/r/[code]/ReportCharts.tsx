"use client";

import { useState } from "react";
import type { FlowChannel, RankSeries } from "../../lib/report-charts";

// 색 + 선 모양을 같이 바꿔 색만으로 가르지 않는다. 흰 바탕에서 색각 구분 검사를 통과한 조합이다
const COLORS = ["var(--w-primary)", "var(--w-orange-50)", "#00A88C", "var(--w-label-assistive)"];
const DASH = [undefined, "7 4", "2 4"];

const WD = ["일", "월", "화", "수", "목", "금", "토"];
const dayNum = (d: string) => Date.parse(`${d}T00:00:00Z`) / 864e5;
const short = (d: string) => d.slice(5).replace("-", "/");
const withDay = (d: string) => `${short(d)} (${WD[new Date(`${d}T00:00:00Z`).getUTCDay()]})`;
const rankText = (r: number | null | undefined) => (r == null ? "기록 없음" : `${r}위`);
const n = (v: number) => v.toLocaleString("ko-KR");

const card = {
  background: "var(--w-bg)",
  border: "1px solid var(--w-line)",
  borderRadius: "var(--w-radius-lg)",
};

const cell = "py-2 pr-2 text-right tabular-nums last:pr-0";

/** 날짜별 순위 : 1위가 맨 위. 처음 잰 날부터 마지막 날까지 전부 보여 준다 */
export function RankLines({ ranks }: { ranks: RankSeries[] }) {
  const days = [...new Set(ranks.flatMap((s) => s.points.map((p) => p.date)))].sort();
  const [picked, setPicked] = useState(days.length - 1);

  const worst = Math.max(...ranks.flatMap((s) => s.points.map((p) => p.rank ?? 1)));
  const step = [1, 2, 5, 10, 20, 50, 100].find((s) => worst / s <= 5) ?? Math.ceil(worst / 5);
  const ticks = [1];
  while (ticks[ticks.length - 1] < worst) ticks.push(step * (step === 1 ? ticks.length + 1 : ticks.length));
  const bottom = Math.max(ticks[ticks.length - 1], 2);

  const from = dayNum(days[0]);
  const span = dayNum(days[days.length - 1]) - from || 1;
  const x = (d: string) => ((dayNum(d) - from) / span) * 100;
  const y = (r: number) => ((r - 1) / (bottom - 1)) * 100;
  const dateLabels = [...new Set([0, Math.floor((days.length - 1) / 2), days.length - 1])];

  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const at = ((e.clientX - box.left) / box.width) * 100;
    setPicked(days.reduce((best, d, i) => (Math.abs(x(d) - at) < Math.abs(x(days[best]) - at) ? i : best), 0));
  };
  const day = days[picked];
  const at = (s: RankSeries, d: string) => s.points.find((p) => p.date === d)?.rank;

  return (
    <div className="p-4 md:p-6" style={card}>
      <ul className="space-y-2">
        {ranks.map((s, k) => {
          const seen = s.points.filter((p) => p.rank !== null);
          return (
            <li key={s.label} className="flex items-center gap-2.5">
              <svg width="24" height="8" aria-hidden="true" className="shrink-0">
                <line x1="1" y1="4" x2="23" y2="4" stroke={COLORS[k]} strokeWidth="2.5" strokeDasharray={DASH[k]} />
              </svg>
              <span className="w-label1 min-w-0 flex-1" style={{ color: "var(--w-label)" }}>{s.label}</span>
              <span className="w-label1 shrink-0 font-bold tabular-nums" style={{ color: "var(--w-label-strong)" }}>
                {seen[0].rank}위 → {seen[seen.length - 1].rank}위
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex" style={{ height: 240 }}>
        <div className="relative w-10 shrink-0" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} className="w-caption1 absolute right-2.5 -translate-y-1/2 tabular-nums" style={{ top: `${y(t)}%`, color: "var(--w-label-alt)" }}>
              {t}위
            </span>
          ))}
        </div>
        <div
          className="relative min-w-0 flex-1 touch-pan-y"
          role="slider"
          tabIndex={0}
          aria-label="날짜별 순위 그래프. 좌우 화살표로 날짜를 고릅니다"
          aria-valuemin={0}
          aria-valuemax={days.length - 1}
          aria-valuenow={picked}
          aria-valuetext={`${withDay(day)} ${ranks.map((s) => `${s.label} ${rankText(at(s, day))}`).join(", ")}`}
          onPointerDown={pick}
          onPointerMove={pick}
          onKeyDown={(e) => {
            const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
            if (!move) return;
            e.preventDefault();
            setPicked((i) => Math.min(days.length - 1, Math.max(0, i + move)));
          }}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            {ticks.map((t) => (
              <line key={t} x1="0" x2="100" y1={y(t)} y2={y(t)} stroke="var(--w-line)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
            <line x1={x(day)} x2={x(day)} y1="0" y2="100" stroke="var(--w-label-assistive)" strokeWidth="1" vectorEffect="non-scaling-stroke" className="print:hidden" />
            {ranks.map((s, k) => (
              <path
                key={s.label}
                d={s.points.map((p, i) => (p.rank === null ? "" : `${i > 0 && s.points[i - 1].rank !== null ? "L" : "M"}${x(p.date)},${y(p.rank)}`)).join("")}
                fill="none"
                stroke={COLORS[k]}
                strokeWidth="2.5"
                strokeDasharray={DASH[k]}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {ranks.map((s, k) =>
            s.points.map((p, i) => {
              const alone = s.points[i - 1]?.rank == null && s.points[i + 1]?.rank == null;
              if (p.rank === null || !(alone || p.date === day || i === s.points.length - 1)) return null;
              return (
                <span
                  key={s.label + p.date}
                  aria-hidden="true"
                  className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{ left: `${x(p.date)}%`, top: `${y(p.rank)}%`, background: COLORS[k], border: "2px solid var(--w-bg)" }}
                />
              );
            }),
          )}
        </div>
        <div className="w-2 shrink-0" />
      </div>
      <div className="relative ml-10 mr-2 mt-3 h-5" aria-hidden="true">
        {dateLabels.map((i) => (
          <span
            key={i}
            className="w-caption1 absolute whitespace-nowrap tabular-nums"
            style={{
              left: `${x(days[i])}%`,
              transform: `translateX(${i === 0 ? "0" : i === days.length - 1 ? "-100%" : "-50%"})`,
              color: "var(--w-label-alt)",
            }}
          >
            {short(days[i])}
          </span>
        ))}
      </div>

      <div className="mt-3 px-3.5 py-3 print:hidden" style={{ background: "var(--w-bg-alt)", borderRadius: "var(--w-radius)" }}>
        <p className="w-label2 font-bold" style={{ color: "var(--w-label-strong)" }}>{withDay(day)}</p>
        <p className="w-label2 mt-0.5" style={{ color: "var(--w-label)" }}>
          {ranks.map((s) => `${s.label} ${rankText(at(s, day))}`).join(" · ")}
        </p>
        <p className="w-caption1 mt-1" style={{ color: "var(--w-label-alt)" }}>그래프를 누르면 그날 순위가 나옵니다.</p>
      </div>

      <details className="mt-1 print:hidden">
        <summary className="w-label2 inline-flex min-h-11 cursor-pointer items-center font-semibold" style={{ color: "var(--w-primary-strong)" }}>
          날짜별 순위를 표로 보기
        </summary>
        <table className="w-label2 w-full" style={{ color: "var(--w-label)" }}>
          <thead>
            <tr style={{ color: "var(--w-label-alt)" }}>
              <th className="py-2 text-left font-medium">날짜</th>
              {ranks.map((s) => <th key={s.label} className={`${cell} font-medium`}>{s.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d} className="border-t" style={{ borderColor: "var(--w-line)" }}>
                <td className="py-2 tabular-nums">{withDay(d)}</td>
                {ranks.map((s) => <td key={s.label} className={cell}>{rankText(at(s, d))}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

const STAGES = [
  { key: "visits", name: "유입" },
  { key: "leads", name: "상담" },
  { key: "contracts", name: "계약" },
] as const;

/** 유입 → 상담 → 계약 : 막대는 단계마다 전체를 100 으로 본 경로별 몫, 띠는 같은 경로가 다음 단계에서 차지하는 몫 */
export function FlowFigure({ channels }: { channels: FlowChannel[] }) {
  const stages = STAGES.map(({ key, name }) => {
    const total = channels.reduce((sum, c) => sum + c[key], 0);
    const parts = channels.map((c, k) => {
      const start = channels.slice(0, k).reduce((sum, p) => sum + p[key], 0);
      return total ? { from: (start / total) * 100, to: ((start + c[key]) / total) * 100 } : { from: 0, to: 0 };
    });
    return { name, total, parts };
  });
  const rate = (a: number, b: number) => (a ? `${((b / a) * 100).toFixed(1)}%` : "계산 안 됨");

  return (
    <div className="p-4 md:p-6" style={card}>
      <div role="img" aria-label={`${stages.map((s) => `${s.name} ${n(s.total)}`).join(", ")}. 경로별 숫자는 아래 표에 있습니다`}>
        {stages.map((s, i) => {
          const next = stages[i + 1];
          return (
            <div key={s.name}>
              <div className="flex items-center gap-3">
                <div className="w-[76px] shrink-0">
                  <p className="w-caption1 font-bold" style={{ color: "var(--w-label-alt)" }}>{s.name}</p>
                  <p className="font-black leading-tight tabular-nums" style={{ color: "var(--w-label-strong)", fontSize: 22 }}>{n(s.total)}</p>
                </div>
                <div className="relative h-11 min-w-0 flex-1" style={{ background: "var(--w-bg-alt)" }}>
                  {s.parts.map((p, k) =>
                    p.to > p.from ? (
                      <span
                        key={k}
                        className="absolute inset-y-0"
                        style={{ left: `${p.from}%`, width: `${p.to - p.from}%`, background: COLORS[k], borderRight: p.to < 99.9 ? "2px solid var(--w-bg)" : undefined, printColorAdjust: "exact" }}
                      />
                    ) : null,
                  )}
                </div>
              </div>
              {next && (
                <div className="flex gap-3">
                  <p className="w-caption1 flex w-[76px] shrink-0 items-center" style={{ color: "var(--w-label-alt)" }}>
                    <span>
                      {next.name}으로
                      <b className="block tabular-nums" style={{ color: "var(--w-label)" }}>{rate(s.total, next.total)}</b>
                    </span>
                  </p>
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-16 min-w-0 flex-1" aria-hidden="true">
                    {s.parts.map((p, k) => {
                      const q = next.parts[k];
                      if (p.to === p.from || q.to === q.from) return null;
                      return (
                        <path
                          key={k}
                          d={`M${p.from},0C${p.from},50 ${q.from},50 ${q.from},100L${q.to},100C${q.to},50 ${p.to},50 ${p.to},0Z`}
                          fill={COLORS[k]}
                          opacity="0.2"
                        />
                      );
                    })}
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="w-caption1 mt-4" style={{ color: "var(--w-label-alt)" }}>막대 길이는 건수가 아니라 경로별 비율입니다.</p>

      <table className="w-label2 mt-4 w-full" style={{ color: "var(--w-label)" }}>
        <thead>
          <tr style={{ color: "var(--w-label-alt)" }}>
            <th className="py-2 text-left font-medium">경로</th>
            {STAGES.map((s) => <th key={s.key} className={`${cell} font-medium`}>{s.name}</th>)}
            <th className={`${cell} font-medium`}>유입 중 계약</th>
          </tr>
        </thead>
        <tbody>
          {channels.map((c, k) => (
            <tr key={c.name} className="border-t" style={{ borderColor: "var(--w-line)" }}>
              <td className="py-2.5 pr-2">
                <span className="mr-2 inline-block size-3 rounded-[3px] align-[-1px]" style={{ background: COLORS[k], printColorAdjust: "exact" }} />
                {c.name}
              </td>
              {STAGES.map((s) => <td key={s.key} className={cell}>{n(c[s.key])}</td>)}
              <td className={`${cell} font-bold`}>{rate(c.visits, c.contracts)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

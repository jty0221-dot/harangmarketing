import type { ReactNode } from "react";
import Link from "next/link";
import RankCardsFold from "./RankCardsFold";
import SectionLabel from "./SectionLabel";
import { ArrowRight, Check, Clock, Search, ShieldCheck, Store } from "lucide-react";
import {
  PLACE_RANK_LABEL_NOTE,
  fromText,
  type PlaceRankCase,
} from "../lib/place-rank-cases";

export const RANK_CASE_NOTE = "네이버 플레이스 순위를 측정한 사례입니다. 일수는 첫 측정부터 표시된 순위를 확인하기까지 걸린 기간입니다. 현재 순위는 다를 수 있으며 업종과 지역에 따라 결과가 달라집니다.";

/**
 * 순위 계측 카드 — 카드 하나가 작품 하나다.
 *
 * 한 매장이 키워드 셋을 올렸으면 카드도 셋이고, 표기가 겹쳐도 묶지 않는다
 * (2026-09-04 (금) 대표 지시 — 겹치는 게 있다면 그래도 추가해 별도의 작품이니깐).
 * 그래서 카드의 제목은 매장이 아니라 키워드다.
 *
 * 숫자와 표기는 app/lib/place-rank-cases.ts 한 곳에서만 온다. 이 파일에 숫자를 적지 않는다.
 * label 과 keyword 는 이미 가림 처리가 끝난 값이라 화면에서 다시 만들지 않는다.
 * 쓸 수 있는 문장은 `67위에서 3위 (21일)` 와 `3위 유지 (23일)` 둘뿐이고 집계값을 새로 만들지 않는다.
 * trend 가 유지인 카드에 올랐다고 적지 않는다 (2026-09-05 (토) 대표 지시).
 * 3위에서 3위는 오른 것이 아니라 지킨 것이다.
 *
 * 서버 · 클라이언트 컴포넌트 양쪽에서 부를 수 있게 훅과 fs 를 쓰지 않는다.
 */

export function PlaceRankCaseCards({
  cases,
  columns = 4,
  fold,
  lead,
}: {
  cases: PlaceRankCase[];
  /** 「순위 측정 기록」 글자 바로 아래, 카드 앞에 놓는 것 (홈의 순위 추적 화면 모음) */
  lead?: ReactNode;
  columns?: 2 | 3 | 4;
  /**
   * 홈처럼 카드가 많은 자리에서만 준다. 앞에서 이 수만큼만 펴 두고 나머지는 단추로 편다 (651px 이상).
   * 650px 이하에서는 전부 가로로 넘기는 두 줄짜리 줄이 된다. 어느 쪽이든 카드는 전부 문서에 남는다.
   */
  fold?: number;
}) {
  if (cases.length === 0) return null;

  const grid =
    columns === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : columns === 3
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

  const card = (c: PlaceRankCase) => {
        const k = c.keywords[0];
        return (
          <article
            key={c.code}
            id={`case-${c.code.toLowerCase()}`}
            className="bg-white border border-gray-200 rounded-2xl p-4 md:p-5 shadow-sm min-w-0 snap-start"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm md:text-base font-semibold text-gray-900 break-words">{k.detail}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                  <Store size={11} strokeWidth={2.5} className="shrink-0" />
                  <span className="break-words">{c.label}</span>
                </p>
                {c.volumeLabel && (
                  <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-gray-700">
                    <Search size={11} strokeWidth={2.5} className="shrink-0" />
                    <span className="tabular-nums">{c.volumeLabel} 검색</span>
                  </p>
                )}
              </div>
              {c.page1 && (
                <span className="shrink-0 inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs font-semibold text-gray-500">
                  <Check size={10} strokeWidth={3} />
                  1~5위
                </span>
              )}
            </div>

            <p className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
              {c.trend === "상승" && (
                <>
                  <span className="text-base font-semibold text-gray-500 tabular-nums">{fromText(k)}</span>
                  <span className="text-xs text-gray-500">에서</span>
                </>
              )}
              <span className="text-2xl font-bold tabular-nums" style={{ color: "var(--w-primary)" }}>
                {k.to}위
              </span>
              {c.trend === "유지" && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500">
                  <ShieldCheck size={11} strokeWidth={2.5} />유지
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 tabular-nums">
                <Clock size={11} strokeWidth={2.5} />({k.days}일{c.trend === "유지" ? " 계측" : ""})
              </span>
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {c.industry}
            </p>
          </article>
        );
  };

  if (typeof fold === "number") {
    // 650px 이하: 바깥 상자가 가로 줄이 되고 안쪽 두 묶음은 풀려서(contents) 카드가 한 줄에 같이 선다
    const cells = `max-[650px]:contents grid ${grid} gap-3 md:gap-4`;
    return (
      <div>
        <p className="mb-3 md:mb-4 text-sm font-semibold text-gray-600">순위 측정 기록</p>
        {lead && <div className="mb-5 md:mb-6">{lead}</div>}
        <div className="max-[650px]:grid max-[650px]:grid-flow-col max-[650px]:grid-rows-2 max-[650px]:auto-cols-[78%] max-[650px]:gap-3 max-[650px]:overflow-x-auto max-[650px]:snap-x max-[650px]:snap-mandatory max-[650px]:-mx-[5vw] max-[650px]:px-[5vw] max-[650px]:scroll-px-[5vw] max-[650px]:pb-1 scrollbar-hide">
          <div className={cells}>{cases.slice(0, fold).map(card)}</div>
          {cases.length > fold && (
            <RankCardsFold label={`기록 ${cases.length}건 전체 펼쳐 보기`}>
              <div className={`${cells} min-[651px]:pt-3 md:pt-4`}>{cases.slice(fold).map(card)}</div>
            </RankCardsFold>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`grid ${grid} gap-3 md:gap-4`}>
      <p className="col-span-full text-sm font-semibold text-gray-600">순위 측정 기록</p>
      {lead && <div className="col-span-full">{lead}</div>}
      {cases.map(card)}
    </div>
  );
}

export default function PlaceRankCasesSection({
  cases,
  eyebrow = "순위 계측 기록",
  title,
  description,
  cta,
  columns = 4,
  compact = false,
  background = "bg-white",
  fold,
  media,
}: {
  cases: PlaceRankCase[];
  /** 「순위 측정 기록」 아래 카드 앞에 놓는 것 (홈의 순위 추적 화면 모음). 영상은 첫 화면 영상에 합쳤다 (2026-12-23 대표 지시) */
  media?: ReactNode;
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  /** 홈 전용. 카드 접기 · 모바일 가로 줄을 같이 켠다 */
  fold?: number;
  cta?: { href: string; label: string };
  columns?: 2 | 3 | 4;
  /** 좁은 자리에서는 아래 안내 문장을 한 줄로 줄인다 */
  compact?: boolean;
  background?: string;
}) {
  if (cases.length === 0) return null;

  return (
    <section className={`py-10 md:py-14 border-t border-gray-100 ${background}`}>
      <div className="w-[min(1200px,90%)] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6 md:mb-8">
          <div className="min-w-0">
            <SectionLabel>{eyebrow}</SectionLabel>
            <h2 className="w-section-title text-gray-900">{title}</h2>
            {description && (
              <p className="mt-2 text-sm text-gray-500 leading-relaxed max-w-2xl">{description}</p>
            )}
          </div>
          {cta && (
            <Link
              href={cta.href}
              className="inline-flex items-center gap-1.5 shrink-0 text-sm font-bold min-h-11 md:min-h-0 hover:underline"
              style={{ color: "var(--w-primary)" }}
            >
              {cta.label}
              <ArrowRight size={13} />
            </Link>
          )}
        </div>

        <PlaceRankCaseCards cases={cases} columns={columns} fold={fold} lead={media} />

        <p className="mt-5 text-xs text-gray-500 leading-relaxed">
          {RANK_CASE_NOTE}
          {!compact && ` ${PLACE_RANK_LABEL_NOTE}`}
        </p>
      </div>
    </section>
  );
}

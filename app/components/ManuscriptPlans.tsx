import { MANUSCRIPT_PLANS, MANUSCRIPT_RANGE } from "../lib/exposure-pages";

export default function ManuscriptPlans() {
  return (
    <section className="bg-white py-14 md:py-20">
      <div className="mx-auto max-w-5xl px-4 md:px-6 lg:px-8">
        <h2 className="text-2xl font-black text-gray-900 md:text-3xl">블로그 원고는 월 {MANUSCRIPT_RANGE}까지 고릅니다</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-gray-700 md:text-base">
          매장 상황과 예산에 맞춰 발행 간격을 정합니다. 아래 구성 사이의 편수도 상담에서 맞춰 드립니다.
        </p>
        <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-4">
          {MANUSCRIPT_PLANS.map((p) => (
            <li key={p.count} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm last:col-span-2 md:p-5 md:last:col-span-1">
              <p className="text-xl font-black tabular-nums text-gray-900 md:text-2xl">{p.count}</p>
              <p className="mt-1 text-sm font-semibold text-blue-700">{p.pace}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

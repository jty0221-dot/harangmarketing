import { Footprints, Heart, Search, Share2, TrendingUp } from "lucide-react";

/** 하랑 블로그에 올린 우리 사례(2025-02-28 · 03-06 · 05-09 글)를 옮겼다. 업체 이름과 지역은 그림에서 지웠다. */
const DIR = "/kakaomap";

const KINDS = [
  { icon: Search, name: "검색 랭킹", text: "카카오맵에서 많이 찾아본 매장 순서입니다." },
  { icon: Footprints, name: "길찾기 랭킹", text: "길찾기를 많이 누른 매장 순서입니다." },
  { icon: Heart, name: "즐겨찾기 랭킹", text: "즐겨찾기에 많이 담긴 매장 순서입니다." },
  { icon: Share2, name: "친구공유 랭킹", text: "카카오톡으로 많이 보낸 매장 순서입니다." },
];

const DIY = [
  { name: "내 매장 찾기", text: "카카오비즈니스의 매장관리에서 사업자등록번호로 조회합니다. 나오면 관리 권한을 신청하고, 없으면 새로 등록합니다." },
  { name: "영업시간과 휴무일 넣기", text: "요일마다 여는 시간과 닫는 시간을 적습니다. 쉬는 시간과 공휴일, 임시 휴무도 따로 적을 수 있습니다." },
  { name: "사진 올리기", text: "100장까지 올릴 수 있고 맨 앞 사진이 대표 사진입니다. 전경, 실내, 메뉴판으로 나눠 올리면 손님이 골라 봅니다." },
  { name: "메뉴와 가격 채우기", text: "지금 파는 메뉴 이름과 가격을 적습니다. 많이 나가는 메뉴 2개에는 추천 표시를 붙일 수 있습니다." },
  { name: "태그와 한줄소개 쓰기", text: "태그는 5개까지, 하나에 8글자 안으로 씁니다. 한줄소개는 50자까지입니다. 동네 이름과 대표 메뉴처럼 손님이 찾는 말을 넣습니다." },
  { name: "소식과 후기 답글", text: "새 메뉴나 쉬는 날을 소식으로 알리고, 후기에 답글을 답니다. 한 달에 한 번은 적힌 내용이 맞는지 다시 봅니다." },
];

const STORE = [
  { src: "store-photo-before", w: 900, h: 690, tag: "정리 전", title: "사진 0장, 메뉴 1개", alt: "정리 전 카카오맵 매장관리 화면. 매장사진 100건 중 0건, 가격정보 20건 중 1건" },
  { src: "store-photo-after", w: 924, h: 690, tag: "정리 후", title: "사진 25장", alt: "정리 후 매장사진 화면. 사진 25건이 전체, 전경, 메뉴판으로 나뉘어 있다" },
  { src: "store-menu-after", w: 756, h: 592, tag: "정리 후", title: "메뉴와 가격 18개", alt: "정리 후 가격정보 화면. 20건 중 18건이 사진과 함께 채워져 있다" },
];

type Shot = { src: string; w: number; h: number; when: string; rank: string; alt: string };
const SEARCH: Shot[] = [
  { src: "rank-a-search-before", w: 648, h: 277, when: "2025년 2월 말", rank: "6위", alt: "카카오맵 트렌드 랭킹 화면. 검색 랭킹 전체 6위" },
  { src: "rank-a-search-after", w: 622, h: 252, when: "2025년 3월 초", rank: "1위", alt: "카카오맵 트렌드 랭킹 화면. 검색 랭킹 전체 1위" },
];
const ROUTE: Shot[] = [
  { src: "rank-a-route-before", w: 648, h: 272, when: "2025년 2월 말", rank: "10위", alt: "카카오맵 트렌드 랭킹 화면. 길찾기 랭킹 전체 10위" },
  { src: "rank-a-route-after", w: 622, h: 276, when: "2025년 3월 초", rank: "6위", alt: "카카오맵 트렌드 랭킹 화면. 길찾기 랭킹 전체 6위" },
];
const SECOND: Shot[] = [
  { src: "rank-b-all", w: 620, h: 348, when: "맛집 전체", rank: "9위", alt: "맛집 전체 9위 화면" },
  { src: "rank-b-korean", w: 620, h: 332, when: "한식", rank: "4위", alt: "맛집 한식 4위 화면" },
];

function Shots({ items }: { items: Shot[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {items.map((s) => (
        <figure key={s.src} className="m-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <figcaption className="flex items-baseline justify-between gap-3 px-4 pt-4 md:px-5">
            <span className="text-sm font-semibold text-gray-600">{s.when}</span>
            <span className="text-2xl font-black text-[var(--w-primary)] md:text-3xl">{s.rank}</span>
          </figcaption>
          {/* eslint-disable-next-line @next/next/no-img-element -- 가림 처리한 실제 화면을 그대로 쓴다 */}
          <img src={`${DIR}/${s.src}.webp`} alt={s.alt} width={s.w} height={s.h} loading="lazy" decoding="async" className="mt-3 block h-auto w-full" />
        </figure>
      ))}
    </div>
  );
}

const H3 = "text-lg font-black text-gray-900 md:text-xl";
const P = "mt-2 max-w-3xl text-sm leading-relaxed text-gray-600 md:text-base";

export default function KakaomapCases() {
  return (
    <>
      <section id="trend" className="scroll-mt-28 bg-gray-50 py-14 md:py-20">
        <div className="mx-auto max-w-5xl px-4 md:px-6 lg:px-8">
          <h2 className="w-section-title text-gray-900">트렌드 랭킹은 무엇인가요</h2>
          <p className={P}>
            카카오맵 앱에서 동네를 고르면 맛집을 순위로 보여 주는 화면입니다. 손님은 아래 네 가지 기준을 바꿔 가며 볼 수 있습니다.
            같은 매장도 기준에 따라 순위가 다릅니다. 자세한 계산 방법은 카카오가 공개하지 않습니다.
          </p>
          <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {KINDS.map((k) => (
              <div key={k.name} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <dt>
                  <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--w-primary)] shadow-sm">
                    <k.icon size={16} className="text-white" strokeWidth={2.5} />
                  </span>
                  <span className="text-base font-bold text-gray-900">{k.name}</span>
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-gray-600">{k.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="cases" className="scroll-mt-28 bg-white py-14 md:py-20">
        <div className="mx-auto max-w-5xl px-4 md:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--w-primary)] shadow-sm">
              <TrendingUp size={16} className="text-white" strokeWidth={2.5} />
            </span>
            <h2 className="w-section-title text-gray-900">매장관리(트렌드랭킹) 실제 사례</h2>
          </div>
          <p className={P}>하랑이 맡은 매장의 실제 화면입니다. 업체 이름과 주소, 매장 사진은 가렸습니다.</p>

          <article className="mt-10">
            <h3 className={H3}>삼겹살집, 빈 화면에서 시작했습니다</h3>
            <p className={P}>
              카카오맵 매장관리를 한 번도 하지 않으신 곳이었습니다. 영업시간과 메뉴, 사진, 소식과 쿠폰까지 채웠습니다. 등록 심사는 하루 만에 끝났습니다. 심사 기간은 매장마다 다릅니다.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {STORE.map((s) => (
                <figure key={s.src} className="m-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                  <figcaption className="px-4 py-4">
                    <span className={`rounded-lg px-2 py-1 text-xs font-bold ${s.tag === "정리 전" ? "bg-gray-100 text-gray-700" : "bg-[var(--w-primary)] text-white"}`}>{s.tag}</span>
                    <span className="mt-2 block text-base font-bold text-gray-900">{s.title}</span>
                  </figcaption>
                  {/* eslint-disable-next-line @next/next/no-img-element -- 가림 처리한 실제 화면을 그대로 쓴다 */}
                  <img src={`${DIR}/${s.src}.webp`} alt={s.alt} width={s.w} height={s.h} loading="lazy" decoding="async" className="block h-64 w-full object-cover object-left-top" />
                </figure>
              ))}
            </div>
            <h4 className="mb-3 mt-8 text-base font-bold text-gray-900">동네 맛집 전체 · 검색 랭킹</h4>
            <Shots items={SEARCH} />
            <h4 className="mb-3 mt-6 text-base font-bold text-gray-900">동네 맛집 전체 · 길찾기 랭킹</h4>
            <Shots items={ROUTE} />
          </article>

          <article className="mt-14">
            <h3 className={H3}>다른 음식점, 지도에서 잘 안 보이던 곳입니다</h3>
            <p className={P}>
              2025년 4월에 시작해 매장 정보와 사진을 다시 정리했습니다. 아래는 5월 초 글에 남긴 트렌드 랭킹 화면입니다.
            </p>
            <div className="mt-6"><Shots items={SECOND} /></div>
          </article>

          <p className="mt-8 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm leading-relaxed text-gray-700">
            그때 그 화면에 나온 순위이고 지금 순위와 다를 수 있습니다. 순위는 매장 정보 말고도 후기와 손님 수, 계절, 주변 매장에 따라 바뀝니다.
          </p>
        </div>
      </section>

      <section id="self" className="scroll-mt-28 bg-gray-50 py-14 md:py-20">
        <div className="mx-auto max-w-5xl px-4 md:px-6 lg:px-8">
          <h2 className="w-section-title text-gray-900">처음이신 분도 직접 하실 수 있습니다</h2>
          <p className={P}>카카오맵 등록은 무료입니다. 아래 순서대로 채우시면 되고, 시간이 없으시면 저희에게 맡기시면 됩니다.</p>
          <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {DIY.map((s, i) => (
              <li key={s.name} className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--w-primary)] text-sm font-black text-white">{i + 1}</span>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-gray-900">{s.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <a href="https://kakaobusiness.gitbook.io/main/channel/run/mystore" target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center text-sm font-bold text-blue-700 underline underline-offset-4">
            카카오 공식 매장관리 안내 보기
          </a>
        </div>
      </section>
    </>
  );
}

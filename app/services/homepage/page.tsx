import ClinicEntry from "./ClinicEntry";
import { Suspense } from "react";
import layout74 from "./Layout74.module.css";
import Film14 from "@/app/components/Film14";
import Link from "next/link";
import { RESULT_CASES } from "../../lib/result-cases";
import { SITE_AUDIT_CASES } from "../../lib/site-audit-cases";
import { Plain, SearchSketch } from "../../components/PlainBlock";
import { PLAIN_TERMS } from "../../lib/plain-terms";
import { ArrowRight, Bot, Camera, ClipboardList, FileText, Globe, ImageOff, LayoutGrid, MapPin, MessageCircle, Phone, Search, ShieldCheck, Smartphone, } from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import JsonLd from "../../components/JsonLd";
import { SITE, breadcrumbLd, faqLd, webPageLd, updatedAt } from "../../lib/seo";
import { HP_DATA_DATE } from "../../lib/homepage-portfolio";
import HomepageGallery from "./HomepageGallery";
import HomepageBrief from "./HomepageBrief";
import IndustryPath from "./IndustryPath";
import ServiceFilm from "@/app/components/ServiceFilm";
import ScrollSteps from "../../components/ScrollSteps";
import BeforeAfterSlider from "../../components/BeforeAfterSlider";
import { HOMEPAGE_TIERS } from "../../lib/homepage-pricing";

const PATH = "/services/homepage";
const TITLE = "홈페이지 제작, 검색에서 발견되고 문의하기까지";
const DESC = "업종별 디자인에 SEO·GEO·AEO를 고려한 정보 구성과 문의 동선을 함께 설계합니다. 공개된 작업 기록을 살펴보고 대표님 업체에 필요한 제작 범위를 확인하세요";

/* 가격은 app/lib/homepage-pricing.ts 한 곳에서 온다 (pricing.json 과 같은 숫자 · 바꾸면 C 결재) */
const TIERS = HOMEPAGE_TIERS;

/** desc 안의 bold 문장만 font-semibold 로 굵게 (발주서 '굵게 처리할 문장' 표) */
type Card = { icon: typeof Search; title: string; desc: string; bold?: string };

function Emph({ text, bold }: { text: string; bold?: string }) {
  if (!bold || !text.includes(bold)) return <>{text}</>;
  const [before, ...rest] = text.split(bold);
  return (
    <>
      {before}
      <span className="font-semibold" style={{ color: "var(--w-label-strong)" }}>{bold}</span>
      {rest.join(bold)}
    </>
  );
}

const PHOTO_NOTES: Card[] = [
  { icon: Smartphone, title: "휴대폰 사진이면 충분합니다", desc: "어떤 장면을 어떻게 찍으면 되는지 촬영 가이드를 보내 드립니다. 매장 · 작업 · 외관 몇 장이면 첫 화면을 채울 수 있습니다" },
  { icon: Camera, title: "촬영이 필요하면 따로 상의합니다", desc: "직접 찍기 어려우시면 하랑 촬영을 따로 견적으로 안내해 드립니다. 촬영 없이 먼저 열고 사진은 나중에 바꿔도 됩니다" },
  { icon: ImageOff, title: "사진 자리는 비워 두고 엽니다", desc: "사진이 늦어지면 그 자리는 깔끔하게 비워 두고 먼저 오픈합니다. 실제와 다른 사진으로 채우지 않습니다", bold: "실제와 다른 사진으로 채우지 않습니다" },
];

const INCLUDED: Card[] = [
  { icon: Search, title: "검색 노출 기본 세팅", desc: "페이지마다 제목 · 설명 · 구조화 데이터 · 사이트맵 · RSS 를 넣고 네이버 서치어드바이저와 구글 서치콘솔에 등록합니다" },
  { icon: Bot, title: "검색에서 찾기 쉬운 서비스 안내", desc: "확인된 업체·서비스 정보와 실제 고객 질문의 답을 정리합니다. 검색 결과에 어떤 내용을 인용할지는 각 플랫폼이 결정합니다" },
  { icon: Phone, title: "문의 전환 동선", desc: "휴대폰 화면 아래에 전화 · 문자 버튼을 고정해, 보던 손님이 바로 연락할 수 있게 만듭니다" },
  { icon: MapPin, title: "플레이스 정보 대조", desc: "확인된 상호 · 주소 · 전화 · 영업 정보를 홈페이지와 네이버 플레이스에 일관되게 안내합니다" },
  { icon: FileText, title: "원고 · 사진 연결", desc: "업종에 맞는 문구 초안을 같이 만들고, 현장 사진은 보정만 해서 올립니다. 연출 사진을 실물처럼 쓰지 않습니다" },
  { icon: ShieldCheck, title: "대표님 명의 · 보안 설정", desc: "도메인과 서버는 대표님 명의로 등록합니다. 보안 헤더와 수집 차단 설정까지 넣어 넘겨 드립니다" },
];

const STEPS: { title: string; desc: string; bold?: string }[] = [
  { title: "상담", desc: "업종 · 지역 · 원하는 분위기를 듣고 맞는 시안을 함께 고릅니다" },
  { title: "자료 받기", desc: "상호 · 전화 · 영업시간 · 서비스 메뉴 · 사진을 받습니다. 빈 곳은 질문지로 채웁니다" },
  { title: "초안", desc: "고르신 시안 위에 대표님 업체 정보를 넣은 초안을 보내 드립니다. 초안에는 확인 전이라는 표시가 붙습니다", bold: "확인 전이라는 표시가 붙습니다" },
  { title: "수정 · 검수", desc: "수정 요청을 반영하고 검색 기본 세팅 · 모바일 화면 · 보안 설정을 검사기로 확인합니다" },
  { title: "오픈 · 인계", desc: "대표님 명의 도메인으로 열고 관리 방법을 알려 드립니다. 월 관리는 선택입니다" },
];

const PARTNER_SITES = [
  { id: "studio", kind: "건축 설계" },
  { id: "golf", kind: "골프 행사 대행" },
  { id: "edu", kind: "교육" },
  { id: "realestate", kind: "부동산 중개" },
  { id: "bio", kind: "바이오 원료" },
  { id: "translation", kind: "통역 · 번역" },
];

// 진행 순서 다섯 단계의 아이콘 (STEPS 와 같은 순서)
const STEP_ICONS = [MessageCircle, ClipboardList, LayoutGrid, ShieldCheck, Globe];

const FAQ = [
  { q: "가게 사진이 하나도 없는데 괜찮나요?", a: "괜찮습니다. 촬영 가이드를 보내 드리고, 휴대폰으로 찍으신 사진으로 시작합니다. 사진이 늦어지면 그 자리는 비워 두고 먼저 엽니다" },
  { q: "우리 업종이 목록에 없으면요?", a: "가장 가까운 시안에서 시작해 대표님 업종에 맞게 구성과 문구를 새로 짭니다" },
  { q: "시안을 고르면 어디까지 바뀌나요?", a: "고르신 시안을 바탕으로 대표님 업체의 상호 · 사진 · 문구로 바꿔 만듭니다. 서비스 메뉴와 고객이 확인할 조건도 함께 정리합니다" },
  { q: "제작 기간은 얼마나 걸리나요?", a: "계약금 입금일부터 15영업일입니다. 사진과 정보가 늦게 오면 그만큼 늦어집니다" },
  { q: "도메인과 서버는 누구 명의인가요?", a: "대표님 명의로 등록하고 계정도 대표님이 가지십니다. 저희와 계약이 끝나도 홈페이지는 그대로 대표님 것입니다" },
  { q: "월 관리는 꼭 해야 하나요?", a: "선택입니다. 오픈 후 3개월은 오류 수정이 무상이고, 월 관리는 그 다음 달부터 월 단위로 고르실 수 있습니다" },
  { q: "검색 순위나 답변 인용이 보장되나요?", a: "보장되지 않습니다. 검색 수집과 내용 이해를 위한 기본 설정, 확인된 업체 정보와 질문·답변 구성을 준비합니다. 순위·답변 인용·문의 성과는 플랫폼의 판단과 경쟁 상황, 콘텐츠·운영 조건에 따라 달라집니다. 관리와 리포트는 선택한 계약 범위를 따릅니다" },
  { q: "SEO·GEO·AEO는 무엇이 다른가요?", a: "SEO는 검색이 페이지를 수집하고 내용을 이해할 수 있도록 제목·설명·구조·사이트맵 등을 정리하는 일입니다. GEO와 AEO는 생성형 검색과 질문·답변 상황을 고려해 확인된 사업 정보, 서비스 조건, 근거와 명확한 답을 구성하는 관점입니다. 별도의 특수 파일이나 스키마 하나로 검색 서비스의 추천이 보장되지는 않습니다" },
];

const LD = [
  webPageLd({ path: PATH, type: "CollectionPage", name: `${TITLE} | 하랑마케팅`, description: DESC, dateModified: updatedAt(PATH, HP_DATA_DATE) }),
  breadcrumbLd([
    { name: "홈", path: "/" },
    { name: "서비스", path: "/services" },
    { name: "홈페이지 제작", path: PATH },
  ]),
  faqLd(FAQ, `${SITE.base}${PATH}`),
];

/** '제작에 기본으로 들어가는 것' 과 같은 카드 : w-card · 단색 primary 아이콘 박스 · 흰 아이콘 */
function CardGrid({ items }: { items: Card[] }) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it) => (
        <div key={it.title} className="w-card p-5 md:p-6">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: "var(--w-primary)" }}>
            <it.icon size={16} strokeWidth={2.5} color="#fff" />
          </span>
          <p className="w-title-3 mt-3" style={{ color: "var(--w-label-strong)" }}>{it.title}</p>
          <p className="w-body-2 mt-1.5" style={{ color: "var(--w-label-alt)" }}>
            <Emph text={it.desc} bold={it.bold} />
          </p>
        </div>
      ))}
    </div>
  );
}

export default function HomepageServicePage() {
  const reports=RESULT_CASES.filter(c=>!c.sample);
  const pair=reports.find(c=>c.id==="case-02")?.beforeAfter?.[0];
  const stats = [
    { label: "공개 마케팅 보고서", value: reports.length, unit: "건" },
    { label: "제작 기간", value: 15, unit: "영업일" },
  ];
  return (
    <>
      <Header />
      <main className="min-h-screen pt-[104px] md:pt-[108px]" style={{ background: "var(--w-bg-alt)" }}>
        <Suspense fallback={null}><ClinicEntry placement="first" /></Suspense>
        {/* 첫 화면은 연출 클립이 아니라 실제로 만든 화면으로 만든 영상이다 (2026-12-24 대표 지시) */}
        <Film14 path="/services/homepage" media={<ServiceFilm name="homepage" />} />
        <JsonLd data={LD} />
        <div className={layout74.page}>
          {/* 실제 화면을 맨 앞에 (2026-12-26 대표 지시) */}
          {/* 협력사와 함께 만들어 실제로 열린 홈페이지. 업체 이름과 로고는 지웠다 (홈페이지공장 partner_cover.py) */}
          <section className="mb-16" aria-labelledby="hp-partners">
            <h2 id="hp-partners" className="w-section-title" style={{ color: "var(--w-label-strong)" }}>실제로 열린 홈페이지</h2>
            <p className="w-body-2 mt-2 mb-6 max-w-[680px]" style={{ color: "var(--w-label-alt)" }}>
              협력사와 함께 만든 협력 제작 사례입니다. 업체 이름과 로고는 지우고 보여 드립니다.
            </p>
            <ul aria-label="협력 제작 사례" tabIndex={0} className="relative flex snap-x snap-mandatory gap-4 overflow-x-auto scrollbar-hide pb-2 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible">
              {PARTNER_SITES.map((p) => (
                <li key={p.id} className="w-[82%] shrink-0 snap-start overflow-hidden rounded-2xl bg-white shadow-sm sm:w-auto">
                  {/* eslint-disable-next-line @next/next/no-img-element -- 이름을 지운 캡처를 그대로 쓴다 */}
                  <img src={`/hp-partners/${p.id}.jpg`} alt={`${p.kind} 홈페이지 첫 화면 (업체 이름은 지움)`} width={1280} height={800} loading="lazy" className="block h-auto w-full" />
                  <p className="px-5 py-4 text-base font-bold" style={{ color: "var(--w-label-strong)" }}>{p.kind}<span className="ml-2 text-sm font-semibold" style={{ color: "var(--w-label-alt)" }}>협력 제작 사례</span></p>
                </li>
              ))}
            </ul>
          </section>

          <HomepageGallery />

          {/* 소개 */}
          <section className="mb-10">
            <h1 className="w-section-title" style={{ color: "var(--w-label-strong)" }}>
              방문은 있는데
              <br />
              왜 문의가 없을까요?
            </h1>
            <p className="w-body-1 mt-3 max-w-[680px]" style={{ color: "var(--w-label-alt)" }}>
              고객이 가격과 작업 사례를 확인한 뒤 바로 문의할 수 있게 첫 화면부터 설계합니다.

            </p>
            <p className="mt-4 w-label-1 font-bold">라이트 {TIERS[0].build}부터 · 부가세 별도 · 계약금 입금 후 15영업일</p>
            <p className="w-caption-1 mt-1">자료 전달이 늦어지면 일정이 조정됩니다.</p>
            <div className={layout74.actions}>
              <a href="#evidence" className="w-btn w-btn-primary"><LayoutGrid size={17}/>실제 작업 전후 보기</a>
              <a href="#industry" className="w-btn w-btn-secondary">업종별 설계 보기</a>
              <a href="#brief" className="w-btn w-btn-secondary">제작 견적 받기</a>
            </div>
            <div className="mt-8 grid max-w-[680px] grid-cols-2 gap-3">
              {stats.map((s) => (
                <div key={s.label} className="w-card px-4 py-4 md:px-5 md:py-5">
                  <p className="w-caption-1" style={{ color: "var(--w-label-assistive)" }}>{s.label}</p>
                  <p className="w-title-1 w-num mt-1" style={{ color: "var(--w-label-strong)" }}>
                    {s.value}
                    <span className="w-label-2 ml-0.5" style={{ color: "var(--w-label-alt)" }}>{s.unit}</span>
                  </p>
                </div>
              ))}
            </div>
          </section>

        <section id="evidence" className="my-16 scroll-mt-36 leading-relaxed [word-break:keep-all]">
          <h2 className="w-section-title">실제 진단과 작업 전후</h2>
          {SITE_AUDIT_CASES.map(c=><article key={c.slug} className={layout74.audit}>
            <div>
              <p>{c.industry} · 모바일 진단</p>
              <h3>첫 화면이 늦게 뜨는 이유</h3>
              <dl>
                <div><dt>주요 콘텐츠 표시</dt><dd>{c.before.lcp}</dd></div>
                <div><dt>첫 방문 데이터</dt><dd>{c.before.weight}</dd></div>
              </dl>
            </div>
            <div>
              <p>영상이 로딩되는 동안에도 고객이 서비스 설명과 상담 버튼을 볼 수 있도록, 용량이 큰 영상은 재생할 때 불러오도록 제안했습니다.</p>
              <small>{c.measuredAt} 측정 · 공개 동의를 받은 개선 전 기록입니다.</small>
              <a href="/contact?service=homepage&plan=모바일첫화면진단">우리 홈페이지 진단 상담 <ArrowRight size={18}/></a>
            </div>
          </article>)}
          {pair&&<article className="my-10">
            <p className="w-caption-1">외식업 · 네이버 플레이스 운영 기록</p>
            <h3 className="w-heading-3 mt-2">사진과 설명이 없던 메뉴를 어떻게 바꿨을까요?</h3>
            <p className="my-3 w-body-2">{pair.caption}</p>
            <BeforeAfterSlider
              ratio="649 / 1205"
              alt="플레이스 메뉴"
              before={{ src: pair.before, label: "작업 전", date: pair.beforeDate }}
              after={{ src: pair.after, label: "작업 후", date: pair.afterDate }}
            />
            <Link className="w-btn w-btn-secondary mt-5" href="/portfolio/cases/case-02">작업 내역과 측정 결과 확인하기 →</Link>
          </article>}
          <details className="border-y py-4"><summary className="font-bold cursor-pointer">업종별 실제 마케팅 보고서 {reports.length}건</summary>
          {reports.map(c=><a key={c.id} href={"/portfolio/cases/"+c.id} className="block py-4 border-t mt-2"><b>{c.industry} ↗</b><p className="mt-1 text-sm">{c.summary}</p></a>)}</details>
        </section>
        {/* 처음 보는 대표님용 쉬운 풀이 · 뜻풀이는 app/lib/plain-terms.ts */}
        <Plain
          bare
          what="업종에 맞는 홈페이지를 만들고, 검색 서비스가 읽을 수 있게 가게 정보를 글자로 정리하는 일입니다. 본 사람이 바로 문의할 수 있는 길도 같이 놓습니다."
          who="홈페이지가 없거나, 있어도 검색에 잡히지 않고 문의가 오지 않는 대표님께 필요합니다."
          terms={[PLAIN_TERMS.seo, { ...PLAIN_TERMS.aeo, desc: "검색 결과에서 고객의 질문에 바로 답할 수 있도록 핵심 내용을 정리합니다." }, { ...PLAIN_TERMS.geo, desc: "검색 서비스가 업체 정보를 인용할 수 있도록 확인된 사실을 홈페이지에 정리합니다." }]}
        >
          <SearchSketch focus={["site"]} />
        </Plain>

          <section className="mb-14" aria-labelledby="why-homepage">
            <h2 id="why-homepage" className="w-section-title">홈페이지는 고객이 판단하는 기준이 됩니다</h2>
            <p className="w-body-2 mt-3 max-w-[780px]" style={{ color: "var(--w-label-alt)" }}>블로그·플레이스·SNS에서 관심을 가진 고객에게 서비스 범위, 선택 이유와 문의 방법을 한곳에서 안내할 수 있습니다. 검색 결과에서 업체를 비교하는 고객에게도, 정확하고 확인 가능한 정보를 제공할 준비가 필요합니다. 디자인만으로는 검색 유입과 문의 전환까지 해결하기 어렵습니다</p>
            <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["검색에서 발견", "업종·서비스별 제목과 설명, 수집 가능한 페이지 구조로 찾을 기반을 준비합니다"],
                ["내용을 이해", "누구를 위한 서비스인지, 어디까지 제공하는지, 어떤 조건인지 명확히 안내합니다"],
                ["비교하고 신뢰", "확인된 업체 정보와 실제 사진·사례, 고객이 자주 묻는 질문을 연결합니다"],
                ["편하게 문의", "고객이 정보를 읽는 흐름에 전화·카카오톡·문의 버튼과 준비할 내용을 배치합니다"],
              ].map(([title,desc],i)=><li key={title} className="w-card p-5"><p className="w-caption-1 font-bold" style={{color:"var(--w-primary)"}}>{i+1}단계</p><h3 className="w-title-3 mt-2">{title}</h3><p className="w-body-2 mt-2" style={{color:"var(--w-label-alt)"}}>{desc}</p></li>)}
            </ol>
          </section>
          <section className="mb-14" aria-labelledby="search-design">
            <h2 id="search-design" className="w-section-title">디자인과 함께 설계하는 검색·정보·문의 구조</h2>
            <CardGrid items={[
              {icon:Search,title:"SEO · 검색이 읽을 수 있도록",desc:"페이지별 제목·설명, 서비스별 정보 구조, 사이트맵과 검색 도구 등록을 준비합니다. 고객이 쓰는 검색어와 페이지 내용이 맞는지 확인합니다"},
              {icon:Bot,title:"GEO · 업체와 서비스가 분명하도록",desc:"상호·위치·서비스·대상·제공 조건을 확인된 정보로 정리합니다. 다른 매체와의 정보 일관성과 설명을 뒷받침하는 근거를 함께 살핍니다"},
              {icon:MessageCircle,title:"AEO · 질문에 명확히 답하도록",desc:"실제 상담에서 나오는 질문을 바탕으로 답과 적용 조건을 구성합니다. FAQ와 읽기 쉬운 문단 구조를 사용하고, 답을 확인한 뒤 문의할 수 있게 연결합니다"},
            ]}/>
            <Link href="/services/google-business-profile#google-seo" className="w-card mt-4 block p-5">
              <h3 className="w-title-3">구글 마케팅과 홈페이지 관리도 함께 맡길 수 있나요?</h3>
              <p className="w-body-2 mt-2">구글 지도에서 찾은 매장과 홈페이지의 영업시간, 전화번호, 예약 링크를 대조합니다. 지점별 구글 SEO 최적화와 AI 검색을 위한 GEO 관리 범위도 확인하세요.</p>
              <span className="mt-3 inline-block font-bold text-blue-700">구글 비즈니스 프로필 대행 보기 →</span>
            </Link>
            <div className="w-card mt-4 p-5"><h3 className="w-title-3">상담할 때 함께 정하는 제작 범위</h3><p className="w-body-2 mt-2" style={{color:"var(--w-label-alt)"}}>업종별 페이지 구성안, 제목·설명과 사업 정보 정리, 질문·답변 초안, 문의 버튼 위치, 모바일 화면과 기본 검색 설정을 확인합니다. 페이지 수·연동·콘텐츠 추가·운영 점검은 선택한 제작 및 관리 계약을 기준으로 정합니다</p><p className="w-caption-1 mt-3" style={{color:"var(--w-label-alt)"}}>검색 순위·검색 서비스의 추천이나 인용·매출은 보장하지 않습니다. 오픈 후에도 실제 유입과 문의를 살펴 개선해야 합니다</p></div>
          </section>

          {/* 제작 조건과 견적 */}
          <section id="conditions" className="scroll-mt-28">
            <h2 className="w-section-title" style={{ color: "var(--w-label-strong)" }}>제작 조건과 견적</h2>
            <p className="w-body-2 mt-2 mb-6 max-w-[680px]" style={{ color: "var(--w-label-alt)" }}>
              업종별로 필요한 기능을 확인하고, 제작 목적과 페이지 수를 선택해 주세요.
            </p>
            <div className={layout74.links}><Link
              href="/services/homepage/tax"
              className="w-card mb-6 flex flex-wrap items-center justify-between gap-3 p-5 transition-shadow hover:shadow-[var(--w-shadow-md)]"
            >
              <div className="min-w-0">
                <p className="w-caption-1 font-bold" style={{ color: "var(--w-primary)" }}>업종별 소개</p>
                <p className="w-title-3 mt-1" style={{ color: "var(--w-label-strong)" }}>세무사 · 세무법인 홈페이지</p>
                <p className="w-body-2 mt-1" style={{ color: "var(--w-label-alt)" }}>담당 세무사와 기장료를 소개하고, 업무별 상담으로 연결하는 구성을 살펴보세요.</p>
              </div>
              <span className="inline-flex items-center gap-1 text-sm font-semibold" style={{ color: "var(--w-primary)" }}>
                자세히 보기
                <ArrowRight size={14} strokeWidth={2.5} />
              </span>
            </Link>
            <Suspense fallback={<Link href="/services/homepage/clinic">병의원 홈페이지 제작</Link>}><ClinicEntry placement="directory" /></Suspense>
            </div>
            <IndustryPath />
            <HomepageBrief />
          </section>

          {/* 사진 안내 (발주 2026-10-04) */}
          <section className="mt-16">
            <h2 className="w-section-title" style={{ color: "var(--w-label-strong)" }}>사진이 없어도 시작할 수 있습니다</h2>
            <CardGrid items={PHOTO_NOTES} />
          </section>

          {/* 포함 사항 */}
          <section className="mt-16">
            <h2 className="w-section-title" style={{ color: "var(--w-label-strong)" }}>제작에 기본으로 들어가는 것</h2>
            <CardGrid items={INCLUDED} />
          </section>

        {/* 제작 조건 */}


          {/* 가격 */}
          <section className="mt-16">
            <h2 className="w-section-title" style={{ color: "var(--w-label-strong)" }}>제작 · 관리 가격</h2>
            <p className="w-body-2 mt-2" style={{ color: "var(--w-label-alt)" }}>
              제작비와 월 관리비 모두 부가세 별도입니다. 도메인 · 서버 실비(연 수만 원)는 대표님 명의로 직접 결제하십니다
            </p>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {TIERS.map((t) => (
                <div key={t.name} className="w-card flex flex-col p-5 md:p-6" style={t.rec ? { outline: "2px solid var(--w-primary)" } : undefined}>
                  <div className="flex items-center gap-2">
                    <p className="w-title-2" style={{ color: "var(--w-label-strong)" }}>{t.name}</p>
                    {t.rec && <span className="w-chip w-chip-blue">상담 기본</span>}
                  </div>
                  <p className="w-caption-1 mt-1" style={{ color: "var(--w-label-alt)" }}>{t.pages}</p>
                  <p className="w-title-1 w-num mt-3" style={{ color: "var(--w-label-strong)" }}>{t.build}</p>
                  <p className="w-label-1 w-num mt-1" style={{ color: "var(--w-primary)" }}>관리 {t.monthly}</p>
                  <ul className="mt-4 space-y-1.5">
                    {t.points.map((p) => (
                      <li key={p} className="w-body-2" style={{ color: "var(--w-label-alt)" }}>· {p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* 진행 순서 */}
          <section className="mt-16">
            <h2 className="w-section-title" style={{ color: "var(--w-label-strong)" }}>15영업일 진행 순서</h2>
            <div className="mt-6">
              <ScrollSteps
                unit="단계"
                steps={STEPS.map((st, i) => {
                  const Icon = STEP_ICONS[i];
                  return { title: st.title, body: <Emph text={st.desc} bold={st.bold} />, icon: <Icon size={16} className="text-white" strokeWidth={2.5} /> };
                })}
              />
            </div>
          </section>

          {/* 자주 묻는 질문 (FAQPage 스키마와 같은 내용) */}
          <section className="mt-16">
            <h2 className="w-section-title" style={{ color: "var(--w-label-strong)" }}>자주 묻는 질문</h2>
            <div className="mt-6 space-y-3">
              {FAQ.map((f) => (
                <details key={f.q} className="w-card p-5">
                  <summary className="w-title-3 cursor-pointer" style={{ color: "var(--w-label-strong)" }}>{f.q}</summary>
                  <p className="w-body-2 mt-2" style={{ color: "var(--w-label-alt)" }}>{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* 상담 */}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-[16px] px-7 py-8" style={{ background: "var(--w-label-strong)" }}>
            <div>
              <p className="w-title-2" style={{ color: "#fff" }}>우리 업체에 필요한 홈페이지는 무엇일까요?</p>
              <p className="w-body-2 mt-1.5" style={{ color: "var(--w-label-disable)" }}>업종 · 현재 운영 매체 · 고객 문의에서 자주 막히는 점을 알려 주세요. 필요한 구성부터 함께 정합니다</p>
            </div>
            <Link href="/contact" className="w-btn w-btn-primary min-h-[44px]">
              상담 신청
              <ArrowRight size={16} strokeWidth={2.5} />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

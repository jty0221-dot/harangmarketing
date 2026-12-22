import type { Metadata } from "next";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { ArrowUpRight, MapPin, Megaphone, CalendarDays } from "lucide-react";

export const metadata: Metadata = {
  title: "부비 운영 안내 · 부천 사업자 모임",
  description: "하랑마케팅이 직접 운영하는 카카오톡 채널 부비의 운영사와 부천 사업자 모임 안내 서비스를 소개합니다.",
  alternates: { canonical: "https://www.harangmarketing.com/bubi" },
};

const guides = [
  [MapPin, "우리 방 업체 찾기", "동네와 업종별로 회원 업체를 찾아 소개와 위치를 확인하고, 필요한 업체의 링크를 공유할 수 있어요."],
  [CalendarDays, "모임 일정과 투표", "정기 모임 안내를 읽고, 일정 투표가 열리면 참석 가능한 날짜를 고를 수 있어요."],
  [Megaphone, "사업자 소식", "부천 사업자가 신청할 수 있는 지원사업과 네이버 플레이스·검색·광고 공지를 분야별로 살펴볼 수 있어요."],
] as const;

export default function BubiPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 pt-[104px] md:pt-[108px]">
        <div className="mx-auto max-w-3xl px-5 py-10 md:py-16" style={{ wordBreak: "keep-all" }}>
          <p className="text-sm font-bold text-[#0056d6]">부천 사업자 모임 · 카카오톡 채널</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-gray-900 md:text-5xl">부비 운영 안내</h1>
          <p className="mt-5 text-lg leading-8 text-gray-700">
            <strong>하랑(하랑마케팅)</strong>이 카카오톡 채널 <strong>부비</strong>와 그룹챗봇을 직접 운영합니다.
            부천 사업자 모임 회원이 가까운 업체를 찾고, 모임 일정과 가게 운영에 필요한 소식을 확인할 수 있도록 돕습니다.
          </p>
          <dl className="mt-7 grid grid-cols-2 gap-5 rounded-2xl border border-gray-200 bg-white p-5 md:grid-cols-4">
            {[
              ["운영 사업자", "하랑"], ["채널명", "부비"], ["대표자", "전태영"], ["사업자등록번호", "706-68-00281"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-gray-600">{label}</dt>
                <dd className="mt-1 text-[15px] font-bold text-gray-900">{value}</dd>
              </div>
            ))}
          </dl>
          <section className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900">부비에서 확인할 수 있는 정보</h2>
            <ul className="mt-3 divide-y divide-gray-200">
              {guides.map(([Icon, title, description]) => (
                <li key={title} className="flex gap-4 py-5">
                  <Icon aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-[#0066ff]" />
                  <div>
                    <h3 className="font-bold text-gray-900">{title}</h3>
                    <p className="mt-1 leading-7 text-gray-600">{description}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mb-5 text-sm leading-6 text-gray-600">챗봇 메뉴는 부비가 연결된 대화방에서 이용할 수 있습니다. 업체 지도는 아래에서 바로 열 수 있습니다.</p>
            <a href="https://bucheon-bbc.vercel.app/map.html" className="inline-flex items-center gap-2 rounded-xl bg-[#0056d6] px-5 py-3 font-semibold text-white hover:bg-[#0044af]">
              부천 사업자 모임 업체 지도 <ArrowUpRight aria-hidden="true" size={18} />
            </a>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

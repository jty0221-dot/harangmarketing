import Header from "../components/Header";
import Footer from "../components/Footer";
import { SITE } from "../lib/seo";
import Consult from "./Consult";

export const metadata = {
  title: "음성으로 시작하는 마케팅 상담",
  description: "매장 홍보에서 막힌 부분을 말하거나 입력해 보세요. 서비스별 점검 내용과 상담 요약을 받아보실 수 있습니다.",
  alternates: { canonical: "/voice" },
};

export default function VoicePage(){
  return <>
    <Header />
    <main className="pt-[104px] md:pt-[108px]">
      <Consult kakao={SITE.kakao + "/chat"} />
    </main>
    <Footer />
  </>;
}

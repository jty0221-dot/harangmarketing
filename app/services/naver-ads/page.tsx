import KeywordServicePage from "../../components/KeywordServicePage";
import ServiceFilm from "../../components/ServiceFilm";
import { NAVER_ADS } from "../../lib/keyword-pages";

export default function Page() {
  return <KeywordServicePage d={NAVER_ADS} media={<ServiceFilm name="naver-ads" />} />;
}

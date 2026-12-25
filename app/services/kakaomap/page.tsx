import KeywordServicePage from "../../components/KeywordServicePage";
import ServiceFilm from "../../components/ServiceFilm";
import { KAKAOMAP } from "../../lib/keyword-pages";

export default function Page() {
  return <KeywordServicePage d={KAKAOMAP} media={<ServiceFilm name="kakaomap" />} />;
}

import KeywordServicePage from "../../components/KeywordServicePage";
import RankSetsFilm from "../../components/RankSetsFilm";
import { LOCATIONS, locationMetadata } from "../../lib/location-pages";

export const metadata = locationMetadata(LOCATIONS.gyeonggi);

export default function Page() {
  return <KeywordServicePage d={LOCATIONS.gyeonggi} media={<RankSetsFilm hero note="영상의 기록은 이 지역 업체만 모은 것이 아닙니다." />} />;
}

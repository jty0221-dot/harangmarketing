import KeywordServicePage from "../../components/KeywordServicePage";
import ServiceFilm from "../../components/ServiceFilm";
import { REVIEW_MARKETING } from "../../lib/keyword-pages";

export default function Page() {
  return <KeywordServicePage d={REVIEW_MARKETING} media={<ServiceFilm name="review" />} />;
}

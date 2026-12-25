import KeywordServicePage from "../../components/KeywordServicePage";
import ServiceFilm from "../../components/ServiceFilm";
import { POWERCONTENTS } from "../../lib/keyword-pages";

export default function Page() {
  return <KeywordServicePage d={POWERCONTENTS} media={<ServiceFilm name="powercontents" />} />;
}

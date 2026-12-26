import KeywordServicePage from "../../components/KeywordServicePage";
import ServiceFilm from "../../components/ServiceFilm";
import { LOCATIONS, locationMetadata } from "../../lib/location-pages";

export const metadata = locationMetadata(LOCATIONS.incheon);

export default function Page() {
  return <KeywordServicePage d={LOCATIONS.incheon} media={<ServiceFilm name="incheon" />} />;
}

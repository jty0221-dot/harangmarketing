import KeywordServicePage from "../../components/KeywordServicePage";
import ServiceFilm from "../../components/ServiceFilm";
import { LOCATIONS, locationMetadata } from "../../lib/location-pages";

export const metadata = locationMetadata(LOCATIONS.gyeonggi);

export default function Page() {
  return <KeywordServicePage d={LOCATIONS.gyeonggi} media={<ServiceFilm name="gyeonggi" />} />;
}

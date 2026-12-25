import BlogDesigns from "../BlogDesigns";
import KeywordServicePage from "../../components/KeywordServicePage";
import ServiceFilm from "../../components/ServiceFilm";
import { BLOG_DESIGN } from "../../lib/keyword-pages";

export default function Page() {
  return <KeywordServicePage d={BLOG_DESIGN} media={<ServiceFilm name="blog-design" />}><BlogDesigns /></KeywordServicePage>;
}

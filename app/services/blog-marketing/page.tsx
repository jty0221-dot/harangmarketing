import ManuscriptPlans from "../../components/ManuscriptPlans";
import KeywordServicePage from "../../components/KeywordServicePage";
import { BLOG_MARKETING } from "../../lib/keyword-pages";

export default function Page() {
  return <KeywordServicePage d={BLOG_MARKETING} top={<ManuscriptPlans />} />;
}

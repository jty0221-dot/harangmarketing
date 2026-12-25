import type { Metadata } from "next";
import { notFound } from "next/navigation";
import KeywordServicePage from "../../components/KeywordServicePage";
import RankSetsFilm from "../../components/RankSetsFilm";
import ServiceFilm from "../../components/ServiceFilm";
import { GUIDES } from "../../lib/guides";
import { SITE, ogImage } from "../../lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ slug: g.path.slice("/guides/".length) }));

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return GUIDES.find((g) => g.path === `/guides/${slug}`);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await find(params);
  if (!g) return {};
  const url = `${SITE.base}${g.path}`;
  return {
    title: g.title,
    description: g.desc,
    keywords: g.keywords,
    alternates: { canonical: url },
    openGraph: { type: "article", title: g.title, description: g.desc, url, images: [ogImage(g.title)] },
  };
}

export default async function Page({ params }: Props) {
  const g = await find(params);
  if (!g) notFound();
  return (
    <KeywordServicePage d={g} media={g.film === "rank" ? <RankSetsFilm hero /> : <ServiceFilm name={g.film} />}>
      <section className="bg-[var(--w-blue-99)] py-14 md:py-20">
        <div className="mx-auto max-w-5xl space-y-12 px-4 md:space-y-16 md:px-6 lg:px-8">
          {g.tables.map((t) => (
            <div key={t.title}>
              <h2 className="w-section-title text-gray-900">{t.title}</h2>
              {t.lead && <p className="mt-3 text-sm md:text-base leading-relaxed text-gray-600">{t.lead}</p>}
              {/* 휴대폰에서는 한 줄이 카드 한 장이 된다. 옆으로 밀어 보는 표를 만들지 않는다 */}
              <table className="mt-6 block w-full text-left md:table md:overflow-hidden md:rounded-2xl md:border-separate md:border-spacing-0 md:border md:border-gray-200 md:bg-white md:shadow-sm">
                <thead className="sr-only md:not-sr-only md:table-header-group">
                  <tr>
                    {t.head.map((h) => (
                      <th key={h} scope="col" className="bg-gray-50 px-5 py-3.5 text-sm font-bold text-gray-700">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="block space-y-3 md:table-row-group">
                  {t.rows.map((row) => (
                    <tr key={row[0]} className="block rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:table-row md:p-0 md:shadow-none">
                      {row.map((cell, i) =>
                        i === 0 ? (
                          <th key={i} scope="row" className="block pb-1 text-base font-bold text-gray-900 md:table-cell md:border-t md:border-gray-200 md:px-5 md:py-4 md:text-sm">{cell}</th>
                        ) : (
                          <td key={i} className="block pt-1.5 text-sm leading-relaxed text-gray-700 md:table-cell md:border-t md:border-gray-200 md:px-5 md:py-4">
                            <span className="mr-2 font-semibold text-blue-700 md:hidden">{t.head[i]}</span>
                            {cell}
                          </td>
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
              {t.note && <p className="mt-3 text-xs md:text-[13px] leading-relaxed text-gray-600">{t.note}</p>}
            </div>
          ))}
        </div>
      </section>
    </KeywordServicePage>
  );
}

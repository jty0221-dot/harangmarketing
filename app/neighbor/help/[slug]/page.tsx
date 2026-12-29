import { notFound } from 'next/navigation';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import { SITE } from '../../../lib/seo';
import { guides } from '../../../lib/neighbor-guides';
import { getNeighborRelease } from '../../../lib/neighbor';

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => guides.map(({slug})=>({slug}));
async function guide({params}:Props) {
  const {slug} = await params;
  return guides.find(g=>g.slug===slug) ?? notFound();
}
export async function generateMetadata(props:Props) {
  const g=await guide(props);
  const url=SITE.base+g.path;
  return {title:g.title,description:g.description,alternates:{canonical:url},openGraph:{type:'article' as const,url,title:g.title,description:g.description,images:[SITE.base+'/neighbor/'+g.image+'.png']}};
}
export default async function Guide(props:Props) {
  const g=await guide(props);
  const release=await getNeighborRelease();
  return <><Header/><main className="mx-auto max-w-3xl px-5 pb-20 pt-32 text-gray-900 [word-break:keep-all]">
    <a href="/neighbor#help" className="font-bold text-blue-700">하랑 이웃 매니저 · 사용법 전체</a>
    <article><h1 className="mt-5 text-3xl font-black leading-tight md:text-4xl">{g.title}</h1>
    <p className="my-6 text-lg leading-8 text-gray-700">{g.description}</p>
    <a href={'/neighbor/'+g.image+'.png'}><img src={'/neighbor/'+g.image+'.png'} width="1200" height="735" className="w-full rounded-xl border border-gray-200" alt={g.title+' 관련 프로그램 화면 확대 보기'}/></a>
    {g.steps.map(([heading,body],i)=><section className="mt-9" key={heading}><h2 className="text-xl font-bold"><span className="mr-3 text-blue-700">0{i+1}</span>{heading}</h2><p className="mt-3 leading-8 text-gray-700">{body}</p></section>)}</article>
    <section className="my-10 rounded-2xl bg-blue-50 p-6"><h2 className="text-xl font-bold">하랑 이웃 매니저</h2>
    <p className="my-4 leading-7">윈도우 PC에서 서로이웃 신청 30건을 무료로 체험하세요. 자동화 기능을 사용하면 네이버에서 추가 인증을 요구하거나 이용을 제한할 수 있습니다.</p>
    <a className="inline-block rounded-xl bg-blue-700 px-5 py-3 font-bold text-white" href={release.downloadUrl}>윈도우용 내려받기</a> <a className="inline-block p-3 underline" href="/neighbor#guide">42초 사용 영상</a></section>
    <nav aria-label="다른 사용법">{guides.filter(item=>item!==g).map(item=><a className="block border-b border-gray-200 py-4 font-semibold hover:text-blue-700" key={item.slug} href={item.path}>{item.title}</a>)}</nav>
  </main><Footer/></>;
}

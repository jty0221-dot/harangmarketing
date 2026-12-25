import {Suspense} from 'react';
import ClinicAdSlot from './ClinicAdSlot';
import ServicePlayer from './ServicePlayer';
import {ArrowUpRight,ArrowDown} from 'lucide-react';
import copy from '../lib/film14.json';
import s from './Film14.module.css';
const films:Record<string,string>={
  "/services": "services",
  "/services/academy": "academy",
  "/services/beauty": "beauty",
  "/services/blog-marketing": "blog-marketing",
  "/services/cafe": "cafe",
  "/services/cafe-distribution": "cafe-distribution",
  "/services/cafe-distribution/reference": "cafe-examples",
  "/services/clinic": "clinic",
  "/services/clinic/medical-ad-guide": "medical-ad-guide",
  "/services/detail-page": "detail-page",
  "/services/detail-page/reference": "detail-examples",
  "/services/homepage": "homepage",
  "/services/homepage/clinic": "clinic-site",
  "/services/homepage/clinic/dental": "dental",
  "/services/homepage/clinic/derma": "derma",
  "/services/homepage/clinic/geo": "geo",
  "/services/homepage/clinic/oriental": "oriental",
  "/services/homepage/clinic/plastic": "plastic",
  "/services/homepage/tax": "tax",
  "/services/instagram": "instagram",
  "/services/persuasion": "persuasion",
  "/services/photo": "photo",
  "/services/photo/food": "food",
  "/services/photo/stay": "stay",
  "/services/photo/price": "price",
  "/services/place": "place",
  "/services/powercontents": "powercontents",
  "/services/restaurant": "restaurant",
  "/services/review-marketing": "review",
  "/services/review": "campaign",
  "/services/shopping": "shopping",
  "/free-check": "free-check",
  "/cases": "cases",
  "/cases/place-rank": "place-rank",
  "/contact": "contact",
  "/portfolio": "portfolio",
  "/process": "process",
  "/about": "about",
  "/studio": "studio",
  "/blog": "blog",
  "/faq": "faq",
  "/location": "location",
  "/location/seoul": "seoul",
  "/location/gyeonggi": "gyeonggi",
  "/location/incheon": "incheon",
  "/kakao-sender": "kakao-sender",
  "/services/naver-ads": "services-naver-ads",
  "/services/kakaomap": "services-kakaomap",
  "/services/blog-design": "services-startup"
};
/** media 를 주면 연출 클립 자리에 그것을 놓는다 (실제 자료로 만든 영상을 쓰는 쪽). */
export default function Film14({path,consultHref,media}:{path:string;consultHref?:string;media?:React.ReactNode}){
 const entry=(copy as Record<string,string[]>)[path];
 const film=films[path];
 if(!film||!entry)return null;
 const [name,a,b,text]=entry;
 const agency=['restaurant','stay','beauty','academy','clinic','cafe','shopping','tax'].includes(film);
 const diagnostic=path==='/free-check';
 const contact=path==='/contact';
 const learn=path==='/studio';
 const place=/place|^\/cases$/.test(path);
 // 옛 머리 단추가 문의 폼에 넘기던 지역 · 업종 값. 그 단추를 걷어 낸 쪽은 영상 머리 단추가 대신 넘긴다.
 const prefill:Record<string,string>={'/location/seoul':'region=서울','/location/gyeonggi':'region=경기도','/location/incheon':'region=인천','/services/academy':'industry=학원','/services/photo':'industry=사진촬영','/services/restaurant':'industry=음식점','/services/shopping':'industry=쇼핑몰'};
 const href=diagnostic?'#instant':contact?'#consult-start':learn?'#service-body':place?'/free-check#instant':'/contact?mode=quick&service='+encodeURIComponent(name)+(prefill[path]?'&'+encodeURI(prefill[path]):'')+'#consult-start';
 const calls:Record<string,string>={'/services/review-marketing':'리뷰 관리 상담','/services/review':'체험단 상담','/services/academy':'지역 마케팅 상담','/services/beauty':'예약 동선 상담','/services/clinic':'병원 마케팅 상담','/services/instagram':'콘텐츠 방향 상담','/services/blog-marketing':'키워드 상담하기','/services/restaurant':'매장 마케팅 상담','/services/homepage':'제작 방향 상담','/services/detail-page':'상품 구성 상담','/services/naver-ads':'광고비 점검 상담','/services/kakaomap':'등록 상태 점검 상담','/services/blog-design':'디자인 상담하기','/services/cafe':'카페 마케팅 상담','/kakao-sender':'도입 문의하기'};
 const action=calls[path]|| (diagnostic?'무료진단 시작하기':contact?'상담 내용 입력하기':learn?'자세히 보기':place?'우리 매장 무료진단':path.includes('/photo')?'촬영 상담하기':'상담 신청하기');
 const heading = <>
   <div className={s.tag}><span/>{name}</div>
   <p className={s.title}>{a}<br/>{b}</p>
  </>;
 const bodySlot = <>
   <p className={s.lead}>{text}</p>
   <div className={s.actions}><a href={consultHref || href}>{action}<ArrowUpRight size={18}/></a>{!learn&&<a href="#service-body">상세 보기<ArrowDown size={16}/></a>}</div>
  </>;
 const stage = media ?? <>
    <ServicePlayer agency={agency} key={film} film={film} name={name} steps={entry.slice(4)}/>
    <small className={s.note}>{agency?<>인물과 상담 장면은 AI로 연출했습니다.　<a href={'/agency59/'+film+'.mp4'} target="_blank" rel="noopener" className="underline">4K 편집본 보기</a></>:["services", "academy", "beauty", "blog-marketing", "cafe", "cafe-distribution", "cafe-examples", "clinic", "medical-ad-guide", "detail-page", "detail-examples", "homepage", "clinic-site", "dental", "derma", "geo", "oriental", "plastic", "tax", "instagram", "persuasion", "photo", "price", "powercontents", "restaurant", "review", "shopping", "free-check", "cases", "place-rank", "contact", "portfolio", "process", "about", "blog", "faq", "location", "seoul", "gyeonggi", "incheon", "kakao-sender", "services-naver-ads", "services-kakaomap", "services-startup"].includes(film)?(film==='place-rank'?'사진은 ':'')+'업종 이해를 위한 연출 이미지입니다.':'하랑마케팅 보유 자료로 구성했습니다.'}</small>
  </>;
 const slot = (content:React.ReactNode, heading:boolean, media=false) =>
   ['/services/blog-marketing','/services/place','/services/clinic'].includes(path)
     ? <Suspense fallback={content}><ClinicAdSlot path={path} heading={heading} media={media}>{content}</ClinicAdSlot></Suspense>
     : content;
 return <div className={s.shell} data-film={film} data-route={path}>
 <div className={s.wrap}>
  <div className={s.heading}>{slot(heading, true)}
  </div>
  <div className={s.stage}>{slot(stage, false, true)}
  </div>
  <div className={s.copy}>{slot(bodySlot, false)}
  </div>
 </div>
 <div id="service-body" className={s.anchor}/>
 </div>
}

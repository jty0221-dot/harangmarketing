// Korean character bigram multinomial naive Bayes, trained from short service examples.
const examples=[
 "근처에서 가게가 안 보여요|동네 맛집 찾으면 안 나와요|가게 위치가 안 나와요|네이버 매장 등록|방문자 리뷰 관리",
 "글을 대신 써 주세요|검색되는 글쓰기|후기 콘텐츠 작성|매장 소식을 꾸준히 쓰고 싶어요|체험 후기 글",
 "팔로워를 늘리고 싶어요|피드 운영 대행|짧은 릴 동영상|계정 관리와 팔로우|해시태그와 프로필",
 "웹사이트 디자인|모바일 화면이 깨져요|회사 소개 웹 제작|도메인 연결과 웹 개발|예약 폼 제작",
 "음식 이미지 제작|펜션 항공 뷰|숙소 내부를 찍어 주세요|메뉴판 사진을 찍고 싶어요|공간 스냅",
 "장바구니 이탈|제품 설명 디자인|스토어 상품 소개|상품 설명 이미지|결제 전 이탈",
 "키워드 입찰가|클릭 단가 조정|캠페인 예산 소진|검색어 입찰 관리|파워 링크 비용",
 "지역 커뮤니티 홍보|동네 커뮤니티 게시판|지역 맘 모임|육아 커뮤니티|게시판 배포"
];
function grams(s:string){
 const tokens:string[]=[];
 for(const w of s.split(/[^\uac00-\ud7a3]+/))for(let i=1;i<w.length;i++)tokens.push(w.slice(i-1,i+1));
 return tokens.filter(w=>!["어요","아요","싶어","세요","주세","해요","고싶","나요","려요","대행","하고","하는"].includes(w));
}
const vocab=new Set<string>();
const models=examples.map(s=>{
 const bag=new Map<string,number>(),g=grams(s);
 for(const w of g){bag.set(w,(bag.get(w)||0)+1);vocab.add(w)}
 return {bag,n:g.length};
});
export function predict(s:string){
 const g=[...new Set(grams(s))].filter(w=>vocab.has(w));
 if(g.length<2)return 8;
 const ranking=models.map(({bag,n},i)=>({i,score:g.reduce((v,w)=>v+Math.log(((bag.get(w)||0)+0.25)/(n+vocab.size*0.25)),0)})).sort((a,b)=>b.score-a.score);
 return ranking[0].score-ranking[1].score>2.2?ranking[0].i:8;
}

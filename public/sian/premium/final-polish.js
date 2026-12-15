document.querySelectorAll('[data-manufacturing]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-manufacturing]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const im=document.querySelector('[data-manufacturing-image]');const shape=b.dataset.manufacturing==='shape';im.src=shape?'../assets/new-hero/b2b-3d.webp':'../assets/new-hero/b2b.webp';im.dataset.mode=shape?'shape':'photo';im.alt=shape?'금속 부품의 3D 형상 연구':'정밀 가공 현장';});

// Editable journey model mirrored in the Harang FigJam board.
;(()=>{
const cases={
 stay:['숙박','아이와 함께 묵을 수 있나요?','가족 여행','둘만의 휴식','최대 인원과 추가 침구','전용 공간과 전망','희망일과 인원 문의'],
 edu:['학원','지금 실력으로 따라갈 수 있을까요?','처음 배우기','심화 과정','첫 수업 예시와 준비물','반 배정 기준과 시간표','수준별 수업 상담'],
 pro:['전문 서비스','상담 전에 뭘 챙겨야 하죠?','개인 상담','사업자 상담','사건 경위와 관련 문서','계약서와 업무 일정','담당 분야 상담'],
 food:['카페','어디에 앉으면 좋을까요?','혼자 읽기','친구와 모임','창가 자리와 조용한 시간','다인석과 주차 안내','인원별 좌석 문의'],
 'food-roastery':['카페','어떤 원두가 입에 맞을까요?','고소한 맛','산뜻한 맛','너트 향과 묵직한 질감','과일 향과 산미','추출 방식별 추천 요청'],
 home:['설비','기사님이 오기 전에 뭘 알려 드릴까요?','물 샘','배수 지연','발생 위치와 누수 사진','문제가 생긴 배수구와 시점','방문 점검 요청'],
 'home-project':['인테리어','어디까지 고칠 수 있나요?','부분 공사','전체 공사','공간별 마감재와 작업 범위','평면도와 공정별 소요 기간','공사 범위 상담'],
 beauty:['뷰티','집에서도 이 스타일이 나올까요?','손질을 짧게','스타일을 오래','손질 전후와 소요 시간','유지 방법과 관리 주기','스타일 상담'],
 b2b:['제조','우리 도면으로 제작할 수 있나요?','시제품','양산','허용 오차와 가공 소재','최소 수량과 납품 일정','도면 검토 요청'],
 clean:['청소','견적에 어느 구역까지 포함되나요?','입주 전','영업장','창틀과 수납장 내부 범위','바닥 소재와 작업 가능 시간','면적별 견적 요청'],
 medical:['병원','첫 방문인데 어떻게 준비하나요?','첫 진료','다시 방문','진료 과목과 준비 서류','담당 의료진과 진료 시간','방문 일정 확인'],
 fitness:['운동','운동이 처음인데 괜찮을까요?','첫 체험','정기 수업','입문 동작과 준비물','수업 강도와 주간 일정','체험 일정 문의'],
 car:['자동차 정비','차를 언제 맡기면 될까요?','이상 소음','정기 점검','소리가 나는 상황과 위치','주행거리와 최근 점검 내역','입고 시간 문의'],
 retail:['스토어','원하는 날까지 받을 수 있나요?','선물 포장','직접 수령','포장 구성과 발송일','수령 장소와 운영 시간','수령 일정 확인'],
 leisure:['공간 대관','우리 모임에 맞는 공간일까요?','워크숍','소규모 모임','좌석 배치와 영상 장비','공간 사진과 이용 규정','대관 일정 문의']
};
const key=document.body.dataset.studio, row=cases[key],first=document.querySelector('.hr-shell');
if(!row||!first)return;
const [industry,question,a,b,c,d,action]=row;
const host=document.createElement('aside');host.id='design-note';host.setAttribute('aria-label','하랑의 설계 예시');document.querySelector("main").append(host);
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>
:host{display:block;clear:both;grid-column:1/-1;width:100%;min-width:0;margin:clamp(48px,6vw,90px) auto;max-width:1280px}
*{box-sizing:border-box}
article{font:16px/1.7 Studio,system-ui,sans-serif;letter-spacing:-.03em;text-align:left;color:var(--ink,#192625);background:var(--paper,#fffcf3);border-block:1px solid currentColor;padding:clamp(18px,3vw,42px) 4px;word-break:keep-all}
small{font-size:14px;letter-spacing:.06em;font-weight:700}
h2{font-size:clamp(22px,3vw,37px);line-height:1.3;letter-spacing:-.05em;margin:16px 0 32px;text-wrap:balance}
.grid{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:20px}
section{position:relative;border-top:1px solid color-mix(in srgb,currentColor 35%,transparent);padding-top:14px}
i{position:absolute;top:-5px;width:9px;height:9px;border-radius:50%;background:currentColor}
b{display:block;font-size:clamp(16px,1.6vw,21px);margin-top:8px}
button,a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;color:inherit;font:inherit;font-weight:650;cursor:pointer}
button{min-height:44px;font:inherit;color:inherit;border-radius:24px;background:transparent;border:1px solid currentColor;padding:6px 14px;margin:8px 4px 0 0}
button[aria-pressed=true]{background:var(--ink,#192625);color:var(--paper,#fffcf3)}
footer{margin-top:20px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;font-size:14px}
a{text-underline-offset:5px;color:inherit;display:inline-flex;align-items:center;min-height:44px;font-weight:700} footer{gap:16px;margin-top:30px}
@media(max-width:740px){.grid{grid-template-columns:1fr;gap:0}section{border:0;border-left:1px solid;padding:0 0 30px 22px}section:last-child{border:0;padding-bottom:0}i{left:-5px;top:0}b{margin-top:3px}button{padding:6px 10px}}
</style><article><small>하랑 디자인 노트　 /　${industry} 디자인 시안</small>
<h2>${question}</h2><div class="grid"><section><i></i><small>01　고객 상황을 골라 보세요</small><div><button>${a}</button><button>${b}</button></div></section>
<section aria-live="polite"><i></i><small>02　먼저 보여줄 정보</small><b></b></section><section><i></i><small>03　다음 행동</small><b>${action}</b></section></div>
<footer><span>고객이 선택한 조건에 맞춰 필요한 정보를 먼저 보여줍니다.</span><a>이 구성으로 하랑에 상담하기 ↗</a></footer></article>`;
const buttons=[...root.querySelectorAll('button')];
function pick(j){
 const follow={stay:'조용히 쉴 수 있는 객실은 어디죠?',edu:'심화반은 어떤 기준으로 나누나요?',fitness:'매주 같은 시간에 수업을 들을 수 있나요?',medical:'다시 방문할 때도 예약해야 하나요?',home:'물이 잘 내려가지 않는데 어디를 확인하죠?'};
 root.querySelector('h2').textContent=j?(follow[key]||question):question;
 buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===j)));
 root.querySelector('b').textContent=j?d:c;
 root.querySelector('a').href='/contact?'+new URLSearchParams({service:'homepage',industry,plan:industry+' 시안 · '+(j?b:a)+' · '+action});
}
buttons.forEach((el,i)=>el.onclick=()=>pick(i));pick(0);
})();

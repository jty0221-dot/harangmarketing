/*__COPY__*/
const norm=s=>s.toLowerCase().replace(/\s/g,'').replace(/숍/g,'샵').replace(/국숫집/g,'국수집'),key='bbc-saved-53af',h=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
/*__PHOTOS__*/
function badge631(n){
const r=roles631[n];if(!r)return '';
const shape=r==='방장'?'M2 5l5 5 5-8 5 8 5-5-2 12H4zM4 19h16v2H4z':'M10 1l2.6 7.4L20 11l-7.4 2.6L10 21l-2.6-7.4L0 11l7.4-2.6zM20 1l1.2 3L24 5l-2.8 1L20 9l-1.1-3L16 5l2.9-1z';
return '<span class="role631"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+shape+'"/></svg>모임 '+r+'</span>'}
function cover85(n,i,first){const [src,alt,kind]=photos85[n];return '<button class="cover85" data-view="'+i+'" aria-label="'+h(n)+' '+kind+' 크게 보기"><img loading="'+(first?'eager':'lazy')+'" decoding="async" class="'+(kind==='업체 사진'?'':'contain85')+'" alt="'+h(alt)+'" src="/'+src+'"><span>'+(kind==='업체 사진'?'확대':kind)+'</span></button>'}
function open85(i){const n=data[i][0],[src,alt,kind]=photos85[n];el('large85').src='/'+src;el('large85').alt=alt;el('title85').textContent=n+(roles631[n]?' · 모임 '+roles631[n]:'');el('desc85').textContent=kind+' · '+alt;el('zoom85').showModal()}
el('close85').onclick=()=>el('zoom85').close();
el('zoom85').onclick=e=>{if(e.target===el('zoom85'))el('zoom85').close()};

/*__CONST__*/
const group96=d=>gu96[d]?'부천':away96.includes(d)?'타지역':'상담·출장';

// 화면 상태: 동네, 분류, 저장한 곳, 공유받은 목록, 지도에서 고른 업체, 공유로 들어온 업체, 가까운 순(ask 는 되돌아와서 다시 켤지)
let area='',cat=0,mine=false,pick=[],at='',lead='',near=false,ask=false,me=null,meAt=0,saved=new Set(),counts={};
try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(n=>data.some(r=>r[0]===n)))}catch{}
// 3D 지도(sky): 쓸 수 있는 기기에서는 평면 지도를 먼저 보여 주고, 다 불러오면 바꿔 넣는다. 안 되면 평면 지도를 그대로 쓴다
let sky=null,able=false,mode='flat',spots=[],dark=false,tour=0,walk=[];
{const gl=o=>{try{const c=document.createElement('canvas').getContext('webgl2',o);c?.getExtension('WEBGL_lose_context')?.loseContext();return !!c}catch{return false}},net=navigator.connection||{};let want='';try{want=localStorage.getItem('bbc-map')||''}catch{}
 const fast=gl({failIfMajorPerformanceCaveat:true});able=fast||gl();
 if(able&&(want==='sky'||!want&&(fast||matchMedia('(pointer:fine)').matches)&&!net.saveData&&!/2g/.test(net.effectiveType||'')))mode='sky'}
const in3d=()=>!!sky&&mode==='sky';
const query=()=>el('q').value.trim(),exact=()=>data.find(r=>r[0]===query());

// 거리: 지도 1칸은 17.7m. 모두 직선거리다
const spot=n=>map24.geo[n],gap=(a,b)=>a&&b?Math.hypot(a[0]-b[0],a[1]-b[1])*17.7:Infinity,stops=map24.stations;
const meter=m=>m<975?Math.max(10,Math.round(m/50)*50)+'m':(m/1000).toFixed(1)+'km';
function far(n,st){
 const p=spot(n);if(!p)return '';
 if(near&&me)return '내 위치에서 직선 '+meter(gap(p,me));
 const s=st>=0?stops[st]:stops.reduce((a,b)=>gap(p,b.slice(1))<gap(p,a.slice(1))?b:a),m=gap(p,s.slice(1));
 return st>=0||m<=1500?s[0]+'에서 직선 '+meter(m):''
}
const way=n=>way24[n]?'<a rel="noopener noreferrer" target="_blank" href="'+way24[n]+'"'+(spot(n)?' aria-label="'+h(n)+' 카카오맵 길찾기">길찾기':'>네이버 지도')+' ↗</a>':'';

// 검색: 상호·업종·동네·메뉴에 역 이름(직선 1km 안)과 자주 쓰는 말을 더한다. '중동카페'처럼 붙여 써도 나눠 찾는다
const alias={'신중동역':['신중동'],'부천시청역':['시청역','부천시청'],'부천종합운동장역':['종합운동장역','종합운동장'],'송내역':['송내'],'까치울역':['까치울'],'소새울역':['소새울']};
const hay=data.map(([n,k,c,d,t])=>[n,k,d,gu96[d]||'',group96(d),alias24[n],...(tag24[k]||'').split(' '),...(item24[n]||'').split('·')].filter(Boolean).map(norm)),intro=data.map(r=>norm(r[4]));
// 분류 이름으로도 찾는다. 업체 정보에 이미 있는 말(카페, 식사)은 그쪽을 따른다
const kinds={};labels.forEach((l,i)=>{if(i)for(const w of [l,...l.split(/[· ]/)].map(norm))if(!hay.some(h=>h.some(x=>x.includes(w))))kinds[w]=i-1});
// 한 글자는 낱말 전체가 같은 곳을 먼저 찾는다 ('회'가 세무회계에 걸리지 않게)
const hit=(i,w)=>kinds[w]!==undefined?kinds[w]===data[i][2]:w.length>1?hay[i].some(h=>h.includes(w)):hay.some(h=>h.includes(w))?hay[i].includes(w):hay[i].some(h=>h.startsWith(w));
const station=w=>stops.findIndex(([s])=>s===w||(alias[s]||[]).includes(w));
// 지도에 그려진 24개 동. 아직 업체가 없는 동을 찾으면 그 둘레에서 가까운 곳을 보여 준다
const lands=[...document.querySelectorAll('.land9 path[id^=dong-]')].map(p=>p.id.slice(5));
const places=[...stops.map(s=>s[0]),...Object.values(alias).flat(),...lands,'부천'].sort((a,b)=>b.length-a.length);
const placed=()=>{const w=norm(query());return lands.includes(w)||station(w)>=0};
// score: 2 상호·업종·동네·메뉴에서 찾음, 1 소개 글에만 있음, 0 없음
function find(q){
 const words=q.split(/\s+/).map(norm).map(w=>w.replace(/^부천시(?!청)/,'부천').replace(/(\D)\d동$/,'$1동')).filter(w=>w&&!['근처','주변','추천','가게','업체','곳'].includes(w));
 // 한 글자는 앞뒤 낱말과 붙여 본다 ('네일 샵', '부천 역')
 const known=w=>station(w)>=0||hay.some(h=>h.some(x=>x.includes(w)))||intro.some(t=>t.includes(w)),glue=l=>l.reduce((a,w)=>{const p=a[a.length-1];if(p&&(w.length===1||p.length===1)&&known(p+w))a[a.length-1]=p+w;else a.push(w);return a},[]);
 const test=list=>{const st=list.map(station);return {st:st.find(s=>s>=0)??-1,dong:list.find(w=>gu96[w])||'',land:list.find(w=>lands.includes(w))||'',has:i=>list.every((w,j)=>st[j]>=0||lands.includes(w)||hit(i,w)),score:i=>Math.min(2,...list.map((w,j)=>hit(i,w)||st[j]>=0&&gap(spot(data[i][0]),stops[st[j]].slice(1))<=1000?2:w.length>1&&intro[i].includes(w)?1:0))}};
 const f=test(glue(words));if(!words.length||data.some((r,i)=>f.score(i)))return f;
 const g=test(glue(words).flatMap(w=>{const p=!lands.includes(w)&&places.find(p=>w.startsWith(p)&&w.length>p.length);if(p)return [p,w.slice(p.length).replace(/^(근처|주변|역)/,'')].filter(Boolean);const s=w.length>1&&stops.find(s=>s[0].startsWith(w));return s?[s[0]]:[w]}));
 return data.some((r,i)=>g.score(i))||f.st<0&&!f.land&&(g.st>=0||g.land)?g:f
}

// 순서는 업종을 골고루 섞어 매일 한 칸씩 돌린다. 공유로 들어온 업체는 맨 앞, 따로 권하지 않는 두 곳은 맨 뒤
const day=Math.floor((Date.now()+324e5)/864e5);
function turn(a){
 const own=a.filter(r=>!quiet24.includes(r[0])),n={},c={},m=[];for(const r of own)n[r[2]]=(n[r[2]]||0)+1;
 for(const r of own){c[r[2]]=(c[r[2]]||0)+1;m.push([(c[r[2]]-.5)/n[r[2]],r])}
 m.sort((x,y)=>x[0]-y[0]);const l=m.map(x=>x[1]),k=l.length&&day%l.length;
 return [...l.slice(k),...l.slice(0,k),...a.filter(r=>quiet24.includes(r[0]))]
}

// 공유 주소
const mapURL=site24+'map.html',shopURL=n=>site24+'s/'+keys24[n]+'.html';
function args(send){
 const p=new URLSearchParams(),q=query();
 if(area)p.set('dong',slug24[area]);if(cat)p.set('cat',cat);
 if(mine&&send)p.set('pick',[...saved].map(n=>keys24[n]).join('.'));else if(pick.length)p.set('pick',pick.map(n=>keys24[n]).join('.'));
 if(q)p.set(!send&&exact()?'shop':'q',q);
 if(at&&!send)p.set('at',keys24[at]);
 if((near||ask)&&!send)p.set('near','1');
 return p.toString()
}
// 지금 보이는 화면을 그대로 여는 주소. 하나만 골랐으면 그 이름이 카톡 미리보기에 나오는 주소
function link(){
 const n=[area,cat,query(),mine,pick.length].filter(Boolean).length;
 if(exact())return shopURL(query());
 if(!n)return mapURL;
 if(n===1&&(area||cat))return site24+'s/'+slug24[area||labels[cat]]+'.html';
 return (n===1&&!query()?site24+'s/pick.html':mapURL)+'?'+args(true)
}
let seen=null,title='',leaving=false;
function sync(){
 el('address9').value=link();document.title=(title?title+' | ':'')+'부천 사장님 지도';
 // 위치와 '저장한 곳' 화면은 주소에 넣지 않고 이 창의 방문 기록에만 적어 둔다. 업체를 보고 돌아오면 그대로 이어진다
 const a=args(false),u=location.pathname+(a?'?'+a:''),was=seen,note=()=>{try{history.replaceState({...history.state,me:near?me:null,t:meAt,own:mine},'')}catch{}};if(u===was)return note();
 seen=u;
 // 전체 지도에서 들어간 첫 화면만 기록에 남겨, 휴대폰 뒤로 가기가 전체 지도로 돌아오게 한다
 try{if(a&&was===location.pathname)history.pushState({map:1,big:history.state?.big},'',u);else if(!a&&!mine&&!near&&history.state?.map){leaving=true;history.back()}else history.replaceState(history.state,'',u)}catch{}
 note()
}
function read(){
 const p=new URLSearchParams(location.search),by=k=>Object.keys(keys24).find(n=>keys24[n]===k)||'',want=norm(p.get('shop')||''),s=want&&data.find(r=>[r[0],alias24[r[0]]||''].some(n=>norm(n)===want));
 const kept=history.state||{};near=!!kept.me&&Date.now()-kept.t<18e5;if(near){me=kept.me;meAt=kept.t}
 ask=!near&&p.has('near');area='';cat=0;mine=!!kept.own&&saved.size>0;pick=[];at='';el('q').value='';
 if(s&&quiet24.includes(s[0]))el('q').value=s[0];
 else if(s){at=s[0];area=gu96[s[3]]?s[3]:group96(s[3])}
 else{
  area=Object.keys(slug24).find(d=>(gu96[d]||d==='타지역'||d==='상담·출장')&&[d,slug24[d]].includes(p.get('dong')))||'';
  cat=Math.min(5,Math.max(0,parseInt(p.get('cat'),10)||0));
  pick=(p.get('pick')||'').split('.').map(by).filter(Boolean);
  el('q').value=(p.get('q')||'').slice(0,40);
  at=by(p.get('at'))
 }
 lead=at;return !!want&&!s
}

const press=(b,on)=>b.setAttribute('aria-pressed',String(on)),all=d=>data.filter(r=>r[3]===d).length;
el('cats').innerHTML=labels.map((s,i)=>'<button data-cat="'+i+'">'+(i?'<i class="dot24 c'+(i-1)+'"></i>':'')+s+'</button>').join('');
el('bydong').innerHTML=Object.keys(gu96).sort((a,b)=>all(b)-all(a)).map(d=>'<button data-dong="'+d+'">'+d+' <b></b></button>').join('');

function render(){
clearTimeout(wait);
const q=query(),f=find(q),one=exact(),from=near&&me?me:f.st>=0?stops[f.st].slice(1):null;
let base=data.filter((r,i)=>(!cat||cat===r[2]+1)&&(!mine||saved.has(r[0]))&&(!pick.length||pick.includes(r[0]))&&(one?r===one:f.score(i)));
// 역이나 동네 안에 없으면 3km 안에서 가까운 세 곳까지 보여 준다. 업체가 없는 동네 이름만 찾았으면 여섯 곳까지
const bare=!!f.land&&!f.dong&&norm(q)===f.land,mid=f.st>=0?stops[f.st].slice(1):f.land&&(b=>[b.x+106+b.width/2,b.y+9+b.height/2])(el('dong-'+f.land).getBBox());let wider=false;
if(!base.length&&q&&mid&&!one){base=data.filter((r,i)=>(!cat||cat===r[2]+1)&&(!mine||saved.has(r[0]))&&!quiet24.includes(r[0])&&f.has(i)&&gap(spot(r[0]),mid)<=3000).sort((x,y)=>gap(spot(x[0]),mid)-gap(spot(y[0]),mid)).slice(0,bare?6:3);wider=base.length>0}
const size=d=>base.filter(r=>r[3]===d||group96(r[3])===d).length;
let hits=base.filter(r=>!area||area===r[3]||area===group96(r[3]));
if(from)hits.sort((a,b)=>{const x=gap(spot(a[0]),from),y=gap(spot(b[0]),from);return x===y?0:x-y});
else if(!wider){hits=turn(hits);if(q&&!one)hits.sort((a,b)=>f.score(data.indexOf(b))-f.score(data.indexOf(a)))}
const first=hits.find(r=>r[0]===lead);if(first)hits=[first,...hits.filter(r=>r!==first)];
title=[pick.length?'공유받은 업체':'',mine?'저장한 곳':'',area,cat?labels[cat]:'',q?(hits.length?'‘'+q+'’'+(wider?' 가까운 업체':''):'검색 결과'):''].filter(Boolean).join(' ');

el('mine').textContent='저장한 곳 '+saved.size;press(el('mine'),mine);press(el('near24'),near);
for(const b of el('cats').children){press(b,+b.dataset.cat===cat);if(+b.dataset.cat===cat)el('cats').scrollLeft=b.offsetLeft-el('cats').offsetLeft-14}
counts={};
for(const b of el('bydong').children){
 const d=b.dataset.dong,num=counts[d]=size(d),g=el(d);
 g.lastElementChild.textContent=b.lastElementChild.textContent=num;g.setAttribute('aria-label',d+' '+num+'곳');
 for(const x of [b,g]){press(x,area===d);x.setAttribute('aria-disabled',String(!num&&area!==d))}
 if(area===d)el('bydong').scrollLeft=b.offsetLeft-el('bydong').offsetLeft-12
}
for(const [id,d] of [['other','상담·출장'],['outside','타지역'],['every','']]){el(id).textContent=(d||'전체')+' '+(d?size(d):base.length);press(el(id),area===d)}
el('count').textContent=(title||'전체 업체')+' '+hits.length+'곳';
el('jump').textContent='목록 '+hits.length+' ↓';
el('found24').hidden=!title;el('found24').className=hits.length?'':'late24';el('found24').textContent=hits.length?hits.length+'곳 보기 ↓':'결과가 없어요';

// 확대할 범위: 동네, 업체 하나, 역 검색, 내 주변, 저장·공유받은 곳
const pinned=hits.filter(r=>spot(r[0]));let ring=null;const zone=gu96[area]?area:!area&&!one&&f.st<0&&!near?f.dong:'',points=l=>l.map(r=>spot(r[0]));let rows=[],frame=[];
if(wider){rows=pinned;frame=[mid,...points(rows)]}
else if(zone){rows=pinned;frame=points(data.filter(r=>r[3]===zone&&spot(r[0])));if(!frame.length){const b=el('dong-'+zone).getBBox();frame=[[b.x+106,b.y+9],[b.x+b.width+106,b.y+b.height+9]]}}
else if(!area&&one&&spot(one[0])){rows=[one];frame=points(rows);at=at||one[0]}
else if(!area&&near&&me&&pinned.length){rows=pinned.slice(0,12);frame=[me,...points(rows.slice(0,8))]}
else if(!area&&f.st>=0){rows=pinned;frame=[from,...points(rows)];ring=from}
else if(!area&&(mine||pick.length)&&pinned.length){rows=pinned;frame=points(rows)}
// 3D 에서는 부천 전체를 볼 때도 가게를 하나씩 고를 수 있다
spots=frame.length?rows:mode==='sky'?pinned:[];if(!spots.some(r=>r[0]===at))at='';
// 핀이 적으면 가까운 역까지 보이게 넓힌다
if(frame.length&&rows.length<4)for(const s of stops)if(rows.some(r=>gap(spot(r[0]),s.slice(1))<=900))frame.push(s.slice(1));
for(const p of document.querySelectorAll('.on24'))p.classList.remove('on24');
const lit=zone||one&&gu96[one[3]]&&one[3]||wider&&f.land;if(lit)el('dong-'+lit).classList.add('on24');
const no=new Map(rows.map((r,i)=>[r[0],i+1])),rest=frame.length?hits.length-rows.length:0,name=title||'내 주변';
el('folio24').textContent=frame.length?name+' 위치':title?title+' '+hits.length+'곳':mode==='sky'?'부천 3D 지도':'부천시 동네별 업체';
el('gu24').textContent=lit?gu96[lit]||'부천시':'오정구 · 원미구 · 소사구';
el('caption').textContent=frame.length?name+' '+hits.length+'곳':'부천 '+size('부천')+'곳 · '+Object.values(counts).filter(Boolean).length+'개 동네';
el('tip24').textContent=!frame.length?mode==='sky'?'간판을 누르면 가게로 날아가고, 지도를 끌면 둘러볼 수 있습니다. 부천 전체에서는 동네마다 업체 수가 나옵니다.':'동네를 누르면 가게 위치가 번호로 나옵니다. 숫자는 업체 수입니다.':rows.length?'번호는 가게 위치이고 목록 번호와 같습니다.'+(rest>0?' 나머지 '+rest+'곳은 목록에서 방문 방법을 확인하세요.':''):hits.length?'이 동네 업체는 방문 위치를 미리 문의해 주세요.':'조건에 맞는 업체가 없어요. 아래 목록에서 조건을 빼 보세요.';
view(rows,frame,lit||'',ring);

const none=mine&&!saved.size?'저장한 업체가 없어요':q&&!gu96[norm(q)]&&el('dong-'+norm(q))?norm(q)+'에는 아직 등록된 업체가 없어요':'조건에 맞는 업체가 없어요';
// 결과가 없으면 어떤 조건을 빼면 몇 곳이 나오는지 바로 보여 준다
const size0=(a,c,m,g,o)=>data.filter((r,i)=>(!c||c===r[2]+1)&&(!m||saved.has(r[0]))&&(!pick.length||pick.includes(r[0]))&&(!a||a===r[3]||a===group96(r[3]))&&(o?r===o:g.score(i))).length;
const on=hits.length?[]:[area&&['area',area,size0('',cat,mine,f,one)],cat&&['cat',labels[cat],size0(area,0,mine,f,one)],mine&&['mine','저장한 곳',size0(area,cat,false,f,one)],q&&['q','검색어',size0(area,cat,mine,find(''))]].filter(Boolean);
const less=on.length>1?on.filter(x=>x[2]).map(([k,t,n])=>'<button data-off="'+k+'">'+t+' 빼고 '+n+'곳 보기</button>').join(''):'';
el('list').innerHTML=(wider?'<p class="got24">'+(f.st>=0?stops[f.st][0]+' 1km 안':f.land)+(bare?'에는 아직 등록된 업체가 없어요':'에는 없어요')+'. 가까운 곳부터 보여 드려요.</p>':'')+(pick.some(n=>!saved.has(n))?'<p class="got24">공유받은 목록입니다. <button data-keep="1">내 저장한 곳에 담기</button></p>':'')+(hits.map((r,j)=>{let [n,k,c,d,t,u,s]=r,i=data.indexOf(r),m=[notes96[n],far(n,f.st)].filter(Boolean).join(' · ');return '<article data-name="'+h(n)+'" class="'+(roles631[n]?(roles631[n]==='방장'?'host631':'team631'):'')+(at===n?' at24':'')+'">'+cover85(n,i,j<3)+(no.has(n)?'<b class="no24 c'+c+'" title="지도 번호">'+no.get(n)+'</b>':'')+'<div class="detail85">'+badge631(n)+'<div class="row"><span class="tag">'+h(k)+'</span><small>'+(gu96[d]?gu96[d]+' '+d:d)+'</small><button class="save push" aria-pressed="'+saved.has(n)+'" aria-label="'+h(n)+' 저장" data-save="'+h(n)+'">'+(saved.has(n)?'저장됨':'저장')+'</button></div><h3><a href="/s/'+keys24[n]+'.html">'+h(n)+'</a></h3><p>'+h(t)+'</p>'+(m?'<span class="geo96">'+h(m)+'</span>':'')+'</div><div class="row links85"><a class="primary" rel="noopener noreferrer" target="_blank" href="'+h(u)+'">'+h(s)+' ↗</a>'+way(n)+'</div><div class="link9"><button data-send="'+h(n)+'">공유하기</button><button data-copy="'+i+'">소개 복사</button>'+(norank24.includes(n)?'':'<a href="/?m=place&amp;shop='+encodeURIComponent(n)+'">진단·순위 ↗</a>')+'</div></article>'}).join('')||'<article><h3>'+none+'</h3><p>동네, 역 이름, 업종으로 다시 찾아보세요. 예: 신중동역, 국수, 세무사</p>'+(less&&'<div class="link9 less24">'+less+'</div>')+'<div class="link9"><button data-reset="1">전체 업체 보기</button><button data-form="1">사장님이신가요? 등록 요청</button></div></article>');
sync()
}

// 확대 지도
const whole=[0,0,704,665];let box=whole,fly=0,last=null,sight=[];
function fit(frame){
 if(!frame.length)return whole;
 const chart=el('chart'),xs=frame.map(p=>p[0]),ys=frame.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 // 핀이 테두리에 걸리지 않게 34px 여백을 두고, 너무 좁게 확대하지 않는다 (가로 1.2km 이상)
 const W=chart.clientWidth||360,H=chart.clientHeight||340,w=Math.max(68,(x1-x0)*W/(W-68),(y1-y0)*W/(H-68)),h=w*H/W;
 return [(x0+x1)/2-w/2,(y0+y1)/2-h/2,w,h]
}
let litNow='',ringNow=null;
function view(rows,frame,lit,ring){
 litNow=lit;ringNow=ring;
 const chart=el('chart'),svg=chart.querySelector('svg'),zoomed=!!frame.length;
 last=zoomed?rows:null;sight=frame;chart.classList.toggle('zoom24',zoomed);card();cancelAnimationFrame(fly);
 if(in3d()){
  const p=ring&&xy(ring);
  sky.show({pins:spots.map((r,i)=>({id:r[0],kind:r[1],no:zoomed?i+1:''})),lands:zoomed?[]:Object.keys(counts).filter(d=>counts[d]).sort((a,b)=>counts[b]-counts[a]).map(d=>({name:d,n:counts[d]})),
   frame:zoomed?frame.map(xy):null,lit,ring:p&&{x:p[0],y:p[1],r:1000},me:near&&me?xy(me):null,at});
  return modeName()
 }
 modeName();el('ink24').innerHTML='';
 const to=fit(frame),a=box,t0=performance.now(),set=v=>{box=v;svg.setAttribute('viewBox',v.map(x=>x.toFixed(2)).join(' '))},end=()=>{set(to);if(zoomed)ink(rows,to)};
 if(a.every((x,i)=>Math.abs(x-to[i])<.05)||document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches)return end();
 const step=t=>{const k=Math.min(1,Math.max(0,(t-t0)/360)),e=1-(1-k)**3;if(k>=1)return end();set(a.map((x,i)=>x+(to[i]-x)*e));fly=requestAnimationFrame(step)};
 fly=requestAnimationFrame(step)
}
// 핀과 역·건물·도로 이름을 겹치지 않게 그린다 (화면 픽셀 기준)
function ink(rows,v){
 const W=el('chart').clientWidth,H=el('chart').clientHeight,k=W/v[2],X=x=>(x-v[0])*k,Y=y=>(y-v[1])*k,f=n=>n.toFixed(1),gapPx=28;
 const p=rows.map(r=>{const g=spot(r[0]);return {r,ax:X(g[0]),ay:Y(g[1]),x:X(g[0]),y:Y(g[1])}}),signs=stops.map(a=>[a[0],X(a[1]),Y(a[2])]).filter(([,x,y])=>x>6&&y>6&&x<W-6&&y<H-6);
 for(let t=0,on=true;t<200&&on;t++){on=false;
  for(let i=1;i<p.length;i++)for(let j=0;j<i;j++){let dx=p[i].x-p[j].x,dy=p[i].y-p[j].y,d=Math.hypot(dx,dy);if(d>=gapPx)continue;if(d<.5){dx=Math.cos(i*2.4);dy=Math.sin(i*2.4);d=1}const m=(gapPx+.5-Math.min(d,gapPx))/2/d;p[i].x+=dx*m;p[i].y+=dy*m;p[j].x-=dx*m;p[j].y-=dy*m;on=true}
  for(const a of p){
   for(const [,x,y] of signs){const d=Math.hypot(a.x-x,a.y-y);if(d<23){a.x+=d<.5?0:(a.x-x)/d*(23.5-d);a.y+=d<.5?-23.5:(a.y-y)/d*(23.5-d);on=true}}
   a.x=Math.min(W-17,Math.max(17,a.x));a.y=Math.min(H-17,Math.max(17,a.y))
  }
 }
 const used=[],free=b=>b[0]>3&&b[1]>3&&b[2]<W-3&&b[3]<H-3&&!used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1])&&!p.some(a=>Math.hypot(a.x-Math.max(b[0],Math.min(a.x,b[2])),a.y-Math.max(b[1],Math.min(a.y,b[3])))<15.5);
 let s='';
 const mark=(name,x,y,size,cls,dot)=>{
  const w=name.length*size*.93+4,h=size+3,r=dot+3,must=cls==='st';if(x<4||y<4||x>W-4||y>H-4)return;
  const b=[[x+r,y-h/2],[x-r-w,y-h/2],[x-w/2,y-r-h],[x-w/2,y+r],[x+dot,y+dot],[x+dot,y-dot-h],[x-dot-w,y+dot],[x-dot-w,y-dot-h]].map(([a,b])=>[a,b,a+w,b+h]).find(free);
  if(!must&&(!b||!free([x-dot,y-dot,x+dot,y+dot])))return;
  used.push([x-dot-1,y-dot-1,x+dot+1,y+dot+1]);
  s+=must?'<rect class="st" x="'+f(x-dot)+'" y="'+f(y-dot)+'" width="'+dot*2+'" height="'+dot*2+'" rx="3"/>':'<circle class="mk" cx="'+f(x)+'" cy="'+f(y)+'" r="'+dot+'"/>';
  if(b){used.push(b);s+='<text class="'+cls+'" x="'+f(b[0]+2)+'" y="'+f(b[3]-3)+'" font-size="'+size+'">'+name+'</text>'}
 };
 if(near&&me){const x=X(me[0]),y=Y(me[1]);if(x>0&&y>0&&x<W&&y<H){s+='<circle class="me" cx="'+f(x)+'" cy="'+f(y)+'" r="7"/>';used.push([x-9,y-9,x+9,y+9])}}
 for(const [,x,y] of signs)used.push([x-6,y-6,x+6,y+6]);
 for(const [n,x,y] of signs){used.shift();mark(n,x,y,12.5,'st',5)}
 const bar=[1000,500,200,100].find(m=>m/17.7*k<=92)||50,L=bar/17.7*k,corner=[[8,H-31],[W-20-L,H-31],[8,6],[W-20-L,6]].map(([x,y])=>[x,y,x+L+10,y+26]).find(free)||[8,H-31];
 used.push([corner[0],corner[1],corner[0]+L+10,corner[1]+26]);
 map24.marks.filter(a=>a[3]<=(v[2]<130?3:v[2]<260?2:1)).sort((a,b)=>a[3]-b[3]).forEach(a=>mark(a[0],X(a[1]),Y(a[2]),11,'mk',2.5));
 let roads=0;
 for(const [name,pts] of map24.names){if(roads>=(W>480?11:7))break;
  const c=[];for(let i=0;i<pts.length;i+=3)c.push([X(pts[i]),Y(pts[i+1]),pts[i+2]]);
  c.sort((a,b)=>Math.hypot(a[0]-W/2,a[1]-H/2)-Math.hypot(b[0]-W/2,b[1]-H/2));
  for(const [x,y,g] of c){const w=name.length*11+4,r=g*Math.PI/180,bw=Math.abs(w*Math.cos(r))+Math.abs(12*Math.sin(r)),bh=Math.abs(w*Math.sin(r))+Math.abs(12*Math.cos(r)),b=[x-bw/2,y-bh/2,x+bw/2,y+bh/2];
   if(free(b)){used.push(b);roads++;s+='<text class="rd" text-anchor="middle" transform="translate('+f(x)+' '+f(y)+') rotate('+g+')" y="4" font-size="11">'+name+'</text>';break}}
 }
 const lead=p.filter(a=>Math.hypot(a.x-a.ax,a.y-a.ay)>4).map(a=>'<path class="ld" d="M'+f(a.ax)+' '+f(a.ay)+'L'+f(a.x)+' '+f(a.y)+'"/><circle class="ld" cx="'+f(a.ax)+'" cy="'+f(a.ay)+'" r="2.5"/>').join('');
 el('ink24').innerHTML='<svg aria-hidden="true" viewBox="0 0 '+W+' '+H+'">'+s+lead+'<path class="sc" d="M'+f(corner[0]+4)+' '+f(corner[1]+17)+'v5h'+f(L)+'v-5"/><text class="sc" x="'+f(corner[0]+4+L/2)+'" y="'+f(corner[1]+14)+'" text-anchor="middle" font-size="11">'+(bar<1000?bar+'m':'1km')+'</text></svg>'+p.map((a,i)=>'<button class="pin24 c'+a.r[2]+'" style="left:'+f(a.x/W*100)+'%;top:'+f(a.y/H*100)+'%" data-pin="'+h(a.r[0])+'" aria-pressed="'+(at===a.r[0])+'" aria-label="'+(i+1)+'번 '+h(a.r[0]+' '+a.r[1])+'">'+(i+1)+'</button>').join('')
}
function card(){
 const b=el('pick24'),r=spots.find(r=>r[0]===at);b.hidden=!r;if(!r){b.innerHTML='';return}
 const [n,k]=r,w=far(n,-1);
 b.innerHTML='<img alt="" src="/'+photos85[n][0]+'"><div><strong>'+(last?spots.indexOf(r)+1+'. ':'')+h(n)+'</strong><small>'+h(k)+(w?' · '+w:'')+'</small></div><button class="shut24" data-shut="1" aria-label="고른 업체 닫기"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="row"><a class="primary" href="/s/'+keys24[n]+'.html">자세히 보기</a>'+way(n)+'<button data-send="'+h(n)+'">공유</button></div>'
}

// 간판 그림(lucide). 업종 이름으로 고르고, 없으면 분류 그림을 쓴다
const signs24={food:'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7',cafe:'M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1M6 2v2',hair:'M9 6a3 3 0 1 1-6 0a3 3 0 1 1 6 0M8.12 8.12 12 12M20 4 8.12 15.88M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0M14.8 14.8 20 20',
beauty:'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z',office:'M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M22 13a18.15 18.15 0 0 1-20 0M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z',gym:'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12',
play:'M6 11h4M8 9v4M15 12h.01M18 10h.01M17.32 5H6.68a4 4 0 0 0-3.978 3.59C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258A4 4 0 0 0 17.32 5z',flower:'M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1M12 10v12M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5ZM12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z',
school:'M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0zM22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5',wear:'M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z',care:'M12 5v14M5 12h14',shop:'M6 8h12l1 13H5L6 8ZM9 8V6a3 3 0 0 1 6 0v2'};
const icon24=(k,c)=>signs24[([[/미용실|헤어|이발|바버/,'hair'],[/PT|피트|헬스|필라|요가|운동/i,'gym'],[/보드게임|파티룸|노래|게임/,'play'],[/꽃/,'flower'],[/양복|의류|옷|수선/,'wear'],[/학원|교습|과외|공방/,'school'],[/치과|병원|의원|한의|약국/,'care']].find(([r])=>r.test(k))||[0,['food','cafe','beauty','shop','office','shop'][c]])[1]];

// ---- 3D 지도 켜기와 단추 ----
// 지도 칸을 3D 지도의 미터로 바꾼다 (동쪽이 x, 남쪽이 y)
let ground=null;
const xy=([x,y])=>{const [a,b,c,d,f,g]=map24.aff,X=x-a,Y=y-d,z=b*g-c*f;return [((g*X-c*Y)/z+126.78-ground.lon0)*ground.kx,(ground.lat0-37.5-(b*Y-f*X)/z)*ground.ky]};
const outline=d=>el('dong-'+d).getAttribute('d').split('M').slice(1).map(s=>s.replace('Z','').trim().split(' ').map(q=>{const [x,y]=q.split(',').map(Number);return xy([x+106,y+9])}));
function modeName(){el('chartMode').textContent=last||in3d()&&(at||sky.near())?'← 부천 전체':able?mode==='sky'?'평면 보기':'3D 보기':el('chart').classList.contains('flat9')?'입체 보기':'평면 보기'}
function dress(){const on=mode==='sky';el('chart').classList.toggle('tall24',on);el('chart').classList.toggle('sky24',in3d());for(const i of ['tools24','tour24','own24'])el(i).hidden=!in3d();el('wait24').hidden=!on||!!sky;if(!on){stroll(false);large(false)}}
let raising=false;
async function raise(){
 if(sky||raising)return;raising=true;
 const file=n=>fetch('/d3/'+n).then(r=>{if(!r.ok)throw Error(n);return r.json()});
 try{
  const [m,base,blds]=await Promise.all([import('/d3/sky24.js'),file('base.json'),file('buildings.json')]);ground=base;
  const at3=([n,x,y,tier])=>{const p=xy([x,y]);return {name:n,x:p[0],y:p[1],tier}};
  sky=await m.createSky({box:el('chart'),holder:el('ink24'),base,blds,lands:lands.map(d=>({name:d,rings:outline(d)})),shops:data.filter(r=>spot(r[0])).map(r=>{const p=xy(spot(r[0]));return {id:r[0],c:r[2],i:icon24(r[1],r[2]),x:p[0],y:p[1]}}),marks:map24.marks.map(at3),parts:[['오정구',354,210],['원미구',320,324],['소사구',435,470]].map(at3),roads:map24.names.map(([name,v])=>({name,at:v.flatMap((_,i)=>i%3?[]:[xy([v[i],v[i+1]])])})),
   on:{pick:tap,land:d=>{if(d&&!el('dong-'+d).classList.contains('on24'))go(d)},grab:()=>stroll(false),hint:toast,near:modeName,turn:a=>{el('turn24').firstElementChild.style.transform='rotate('+(-a).toFixed(3)+'rad)'},fail:lower}});
  dress();if(mode==='sky'){render();sky.rise()}else sky.stop(true)
 }catch(e){console.warn('3D',e);lower()}
 raising=false
}
// 3D 를 못 쓰게 되면 평면 지도로 돌아간다
function lower(){sky?.stop(true);sky=null;able=false;mode='flat';for(const c of document.querySelectorAll('.gl24,.cv24'))c.remove();dress();render()}
function swap(){mode=mode==='sky'?'flat':'sky';try{localStorage.setItem('bbc-map',mode)}catch{}sky?.stop(mode!=='sky');dress();render();if(mode==='sky')raise()}
// 가게 하나를 고르거나 다시 놓는다
function tap(n,keep){
 at=at===n&&keep!==true?'':n;
 if(in3d())view(last||[],sight,litNow,ringNow);else for(const x of el('ink24').querySelectorAll('[data-pin]'))press(x,x.dataset.pin===at);
 card();sync();
 for(const x of el('list').children)x.classList.toggle('at24',!!at&&x.dataset.name===at);
 if(at&&keep!==true&&!el('areas').classList.contains('big24'))(innerWidth>800?el('list').querySelector('.at24'):el('pick24'))?.scrollIntoView({block:'nearest',behavior:'smooth'})
}
// 업체 둘러보기: 지금 보이는 가게를 차례로 찾아간다. 업종과 위치만 보여 주는 곳은 넣지 않는다
function stroll(on){
 const was=tour;clearTimeout(tour);tour=0;if(on){const l=spots.filter(r=>!quiet24.includes(r[0])),i=l.findIndex(r=>r[0]===at)+1;walk=[...l.slice(i),...l.slice(0,i)];if(walk.length)stride()}
 if(was||on){press(el('tour24'),!!tour);el('tour24').lastElementChild.textContent=tour?'멈추기':'업체 둘러보기'}
}
function stride(){const r=walk.shift();if(r){tour=setTimeout(stride,5600);return tap(r[0],true)}stroll(false);at='';render()}
// 크게 보기: 화면 전체에 지도를 편다. 휴대폰 뒤로 가기나 Esc 로 닫힌다
function large(on,back){
 const a=el('areas'),was=a.classList.contains('big24');if(was===on)return;
 a.classList.toggle('big24',on);document.documentElement.classList.toggle('lock24',on);press(el('big24'),on);el('big24').setAttribute('aria-label',on?'지도 작게 보기':'지도 크게 보기');sky?.big(on);
 try{if(on)history.pushState({...history.state,big:1},'');else if(!back)history.replaceState({...history.state,big:0},'')}catch{}
 if(!on&&innerWidth<=800)el('areas').scrollIntoView({block:'start'})
}

// 누르기
function jump(){el('heading').scrollIntoView({block:'start'})}
function show(){if(innerWidth<=800||innerHeight<=480)last?el('chart').scrollIntoView({block:'nearest'}):jump()}
function leave(place){if(exact()||place&&placed())el('q').value='';pick=[];lead='';at=''}
function choose(d){leave(true);area=area===d?'':d;render();if(area)show()}
// 업체가 없는 동네를 누르면 그 둘레에서 가까운 곳을 보여 준다
function go(d){
 if(!gu96[d]){if(mine)return toast(d+'에는 아직 등록된 업체가 없어요.');leave(true);area='';near=ask=false;el('q').value=d;render();return show()}
 if(area!==d&&!counts[d]&&!exact()&&!placed()&&!pick.length)return toast(d+'에는 조건에 맞는 업체가 없어요.');choose(d)}
function reset(own){area='';cat=0;mine=own===true;pick=[];at='';lead='';near=ask=false;el('q').value='';render();if(in3d())sky.front()}
function send(n){const [,k,,d]=data.find(r=>r[0]===n);share(n+' · '+(gu96[d]?'부천 '+d+' ':'')+k,shopURL(n))}
let wait=0;
// 고른 동네에 그 분류가 없으면 빈 화면 대신 부천 전체에서 보여 준다
el('cats').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(exact()||pick.length)area='';leave();cat=+b.dataset.cat;
 if(cat&&area&&!data.some(r=>r[2]+1===cat&&[r[3],group96(r[3])].includes(area))){toast(area+'에는 아직 없어서 부천 전체에서 찾았어요.');area=''}
 render()};
el('bydong').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.dong)};
for(const d of Object.keys(gu96)){el(d).onclick=e=>{e.stopPropagation();go(d)};el(d).onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(d);if(gu96[area])el('chartMode').focus({preventScroll:true})}}}
// 지도 땅을 눌러도 그 동네로 간다. 이름표 둘레 6px 까지는 이름표로 본다. 땅마다 빈 처리기를 달아 두어야 휴대폰이 옆 동네로 바꿔 누르지 않는다
const near6=e=>[...document.querySelectorAll('.loc96')].find(g=>{const r=g.querySelector('rect').getBoundingClientRect();return r.width&&e.clientX>r.left-6&&e.clientX<r.right+6&&e.clientY>r.top-6&&e.clientY<r.bottom+6})?.id;
for(const n of document.querySelectorAll('.land9 path[id^=dong-]'))n.onclick=()=>{};
el('chart').onclick=e=>{if(in3d())return;const t=e.target,d=near6(e)||((t.id||'').startsWith('dong-')&&!t.classList.contains('on24')?t.id.slice(5):'');if(d)go(d)};
el('ink24').onclick=e=>{const b=e.target.closest('[data-pin],[data-land]');if(!b)return;e.stopPropagation();b.dataset.land?go(b.dataset.land):tap(b.dataset.pin)};
el('pick24').onclick=e=>{const b=e.target.closest('button');if(b)b.dataset.shut?tap(at):send(b.dataset.send)};
el('in24').onclick=()=>sky.zoom(1.7);el('out24').onclick=()=>sky.zoom(1/1.7);el('turn24').onclick=()=>sky.turn();
el('night24').onclick=()=>{dark=!dark;press(el('night24'),dark);el('areas').classList.toggle('dark24',dark);sky.night(dark)};
el('tour24').onclick=()=>stroll(!tour);el('big24').onclick=()=>large(!el('areas').classList.contains('big24'));
addEventListener('pointerdown',e=>{if(tour&&!e.target.closest?.('#tour24,#tools24'))stroll(false)},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))large(false)});
el('chartMode').onclick=()=>{
 if(last||in3d()&&at){if(exact()||placed())el('q').value='';area='';at='';lead='';near=ask=false;mine=false;pick=[];render();if(in3d())sky.home();return}
 if(in3d()&&sky.near())return sky.home();
 if(able)return swap();
 el('chart').classList.toggle('flat9');modeName()
};
el('other').onclick=()=>choose('상담·출장');el('outside').onclick=()=>choose('타지역');el('every').onclick=()=>choose('');el('jump').onclick=el('found24').onclick=jump;el('up').onclick=()=>scrollTo(0,0);el('clear').onclick=reset;el('back74').onclick=()=>el('areas').scrollIntoView({block:'start'});
el('mine').onclick=()=>{reset(!mine);if(mine)show()};
// 한글을 치는 동안 화면이 깜빡이지 않게 잠깐 기다린다. 새로 찾으면 앞에서 고른 동네는 풀고, 분류는 맞는 곳이 있을 때만 남긴다
el('q').oninput=()=>{clearTimeout(wait);wait=setTimeout(()=>{area='';at='';lead='';mine=false;pick=[];const f=find(query()),spotted=f.st>=0||f.land;if(spotted)near=ask=false;if(cat&&!data.some((r,i)=>cat===r[2]+1&&(f.score(i)||spotted&&f.has(i))))cat=0;render()},180)};
el('q').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.target.blur();setTimeout(show,200)}};
// 가까운 순: 위치는 이 기기에서만 쓰고 밖으로 보내지 않는다. 주소에는 켰다는 표시만 남기고, 30분이 지났으면 허락해 둔 기기에서만 다시 켠다
function locate(back){
 const tip=' 신중동역처럼 역 이름으로 검색해 보세요.',stop=t=>back?drop():toast(t+tip),no=e=>stop(e?.code===1?'위치 사용이 꺼져 있어요.':'위치를 확인하지 못했어요.');
 if(!navigator.geolocation)return no();
 if(!back)toast('위치를 확인하고 있어요. 이 기기에서만 쓰고 밖으로 보내지 않아요.');
 navigator.geolocation.getCurrentPosition(({coords:c})=>{
  const a=map24.aff,x=c.longitude-126.78,y=c.latitude-37.5,here=[a[0]+a[1]*x+a[2]*y,a[3]+a[4]*x+a[5]*y];
  if(c.accuracy>3000)return stop('지금 잡힌 위치가 정확하지 않아요.');
  if(Math.min(...Object.values(map24.geo).map(p=>gap(p,here)))>15000)return stop('부천에서 멀리 계신 것 같아요.');
  if(back&&!ask)return;
  me=here;meAt=Date.now();near=true;ask=false;if(back)return render();
  area='';at='';lead='';if(placed()||exact())el('q').value='';render();show();toast('가까운 순으로 정리했어요. 거리는 직선 기준이에요.')
 },no,{timeout:15000,maximumAge:300000})
}
function drop(){if(ask){ask=false;render()}}
async function again(){if(!ask)return;let on=false;try{on=(await navigator.permissions.query({name:'geolocation'})).state==='granted'}catch{}on?locate(true):drop()}
el('near24').onclick=()=>{if(near){near=ask=false;return render()}locate()};
function keep(){try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{toast('이 창에서만 저장돼요')}}
el('list').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;const {view:v,copy:i,reset:r,send:s,save:n,keep:k,form:f,off:o}=b.dataset;
 if(f)return el('form').onclick();
 if(v!==undefined)return open85(+v);
 if(s)return send(s);
 if(r)return reset();
 if(o){if(o==='area')area='';else if(o==='cat')cat=0;else if(o==='mine')mine=false;else el('q').value='';return render()}
 if(k){pick.forEach(n=>saved.add(n));keep();toast('저장한 곳에 담았어요.');return render()}
 if(i!==undefined){const [n,k,,d,t,u]=data[i];return copy(['[부천 사업자 모임'+(roles631[n]?' · '+roles631[n]:'')+'] '+n+' · '+(group96(d)==='상담·출장'?k:(gu96[d]?'부천 ':'')+d+' '+k),t,shopURL(n),u].join('\n'))}
 if(n){const on=!saved.has(n);on?saved.add(n):saved.delete(n);keep();if(mine)return render();press(b,on);b.textContent=on?'저장됨':'저장';el('mine').textContent='저장한 곳 '+saved.size}
};
el('form').onclick=()=>copy('[부천 사장님 지도 등록·수정 요청]\n상호명:\n업종:\n동네:\n한 줄 소개:\n공개할 업체 링크:\n지도 공개 동의: 예 / 아니오\n개인 연락처는 빼고 운영진에게 전달해 주세요.','양식을 복사했어요. 모임 카톡방에서 운영진에게 보내 주세요.');
el('address9').onclick=()=>el('address9').select();
el('copy9').onclick=()=>copy(el('address9').value,'링크를 복사했어요. 카톡 대화방에 붙여 넣으세요.');
// 휴대폰에서는 지도가 먼저 보이게 공유 칸을 지도 아래로 옮기고, 맨 위에는 작은 공유 단추를 둔다
const slim=matchMedia('(max-width:800px)'),place=()=>slim.matches?el('areas').after(el('send24')):el('cats').before(el('send24'));place();slim.onchange=place;
el('top24').onclick=el('share9').onclick=()=>{const u=el('address9').value;share((title?title+' | ':'')+'부천 사장님 지도',u,u.includes('/map.html?')?el('count').textContent+' | 부천 사장님 지도':'')};
// 지도를 휴대폰에 앱처럼 깐다. 크롬과 삼성 인터넷은 설치 창을 바로 띄우고, 아이폰은 순서를 알려 준다. 깔 수 없는 카톡 같은 앱 안과 이미 깐 화면에서는 단추가 나오지 않는다
const put24=el('put24'),ua24=navigator.userAgent;let setup24;
put24.hidden=navigator.standalone||!(/iPhone|iPad/.test(ua24)||/Macintosh/.test(ua24)&&navigator.maxTouchPoints>1)||!/Safari\//.test(ua24)||/KAKAOTALK|NAVER|Instagram|FBA[NV]|Line\/|Daum/i.test(ua24);
addEventListener('beforeinstallprompt',e=>{if(!matchMedia('(pointer:coarse)').matches)return;e.preventDefault();setup24=e;put24.hidden=false});
addEventListener('appinstalled',()=>{put24.hidden=true;toast('홈 화면에 추가했어요.')});
put24.onclick=()=>{
 if(setup24){setup24.prompt();setup24=null;put24.hidden=true;return}
 const d=document.createElement('dialog');d.className='hand24';d.innerHTML='<p><b>아이폰 홈 화면에 추가하기</b></p><ol><li>브라우저의 공유 단추를 누르세요. 안 보이면 주소 옆 메뉴를 누르고 공유를 고르세요.</li><li>목록을 아래로 내려 홈 화면에 추가를 누르세요.</li><li>추가를 누르면 지도가 앱처럼 열려요.</li></ol><button type="button">닫기</button>';
 d.lastChild.onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal()
};
let wide=0;addEventListener('resize',()=>{clearTimeout(wide);wide=setTimeout(()=>{if(last&&!in3d()&&el('chart').clientWidth)view(last,sight,litNow,ringNow)},120)});
// 우리가 부른 뒤로 가기면 화면은 이미 맞으므로 주소만 맞춘다 (그 사이 다른 동네를 눌렀어도 풀리지 않게)
addEventListener('popstate',()=>{const own=leaving;leaving=false;if(!history.state?.big)large(false,true);seen=location.pathname+location.search;if(own)return sync();read();render();again()});

dress();const lost=read();render();again();
if(mode==='sky')document.readyState==='complete'?raise():addEventListener('load',raise);
if(lost)toast('찾으시는 업체는 지금 이 지도에 없어요. 다른 업체를 둘러보세요.');
if(area||cat||pick.length||query())requestAnimationFrame(show);

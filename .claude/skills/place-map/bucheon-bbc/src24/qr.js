const all=__LIST__,names=el('names'),small=matchMedia('(max-width:759px)'),touch=matchMedia('(pointer:coarse)').matches,by=k=>all.find(a=>a[0]===k)||all[0];let now,paper;
names.innerHTML=all.map(([k,n])=>'<button type="button" data-k="'+k+'"></button>').join('');[...names.children].forEach((b,i)=>b.textContent=all[i][1]);
// 휴대폰에서는 링크 대신 안내판 그림을 그대로 보낸다. 누르는 순간 바로 보낼 수 있게 고를 때 받아 둔다
async function ready([,,file]){paper=null;if(touch&&navigator.canShare)try{const b=await(await fetch('/'+file)).blob();if(now[2]===file)paper=new File([b],el('down').download,{type:'image/jpeg'})}catch{}}
function pick(k){now=by(k);const [key,n,file]=now;for(const b of names.children)b.setAttribute('aria-pressed',String(b.dataset.k===key));el('paper').src=el('down').href='/'+file;el('paper').alt=n+' QR 안내판';el('down').download='QR안내판_'+n.replace(/[\\/:*?"<>|]/g,' ')+'.jpg';document.title=n+' QR 안내판 | 부천 사장님 지도';try{history.replaceState(null,'','?at='+key)}catch{}ready(now)}
names.onclick=e=>{const b=e.target.closest('button');if(b){pick(b.dataset.k);if(small.matches){el('shops').open=false;el('one').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}}};
el('q').oninput=()=>{const w=el('q').value.replace(/\s/g,'').toLowerCase();for(const b of names.children)b.hidden=!b.textContent.replace(/\s/g,'').toLowerCase().includes(w)};
el('send').onclick=async()=>{if(paper&&navigator.canShare({files:[paper]}))try{return await navigator.share({files:[paper]})}catch(e){if(e.name==='AbortError'||e.name==='InvalidStateError')return}
 share(now[1]+' QR 안내판',__SITE__+'qr.html?at='+now[0])};el('print').onclick=()=>el('paper').decode().then(()=>print(),()=>toast('그림을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.'));
const first=new URLSearchParams(location.search).get('at');pick(first);if(small.matches&&now[0]===first)el('shops').open=false;small.onchange=()=>{if(!small.matches)el('shops').open=true};

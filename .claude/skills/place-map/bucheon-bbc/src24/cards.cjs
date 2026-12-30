/* eslint-disable @typescript-eslint/no-require-imports */
// 카톡 미리보기 그림(1200x630) 만들기. cards24/todo.json 을 읽어 cards24/<이름>.jpg 로 저장한다.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),dir=path.join(root,'cards24')
const {open,save}=require('./browser.cjs')
const {mark,cards}=JSON.parse(fs.readFileSync(path.join(dir,'todo.json'),'utf8')),html=fs.readFileSync(path.join(__dirname,'card.html'),'utf8')
const type={'.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'},uri=f=>'data:'+type[path.extname(f)]+';base64,'+fs.readFileSync(f).toString('base64')
;(async()=>{const b=await open(),t0=Date.now();let next=0
try{await Promise.all(Array.from({length:4},async()=>{const p=await b.newPage({viewport:{width:1200,height:630}});await p.setContent(html)
if(process.env.BBC_FONT){await p.addStyleTag({content:'@font-face{font-family:Pretendard;font-weight:100 900;src:url('+'data:font/woff2;base64,'+fs.readFileSync(process.env.BBC_FONT).toString('base64')+')}'});await p.evaluate(()=>document.fonts.load('700 20px Pretendard','가'))}
for(let c;c=cards[next++];){await p.evaluate(async([c,pics,mark,spot])=>{const q=s=>document.querySelector(s),box=q('.p');document.body.className=spot?'spot':'';q('.b').classList.toggle('on',!!spot);if(spot){const m=q('.m img');m.src=spot;await m.decode()}
box.className='p n'+pics.length+(c.fit==='contain'?' contain':'');box.innerHTML='';for(const u of pics){const i=new Image();i.src=u;box.append(i);await i.decode()}
q('.k').innerHTML='';for(const [t,v] of [['span',c.sub],['i',c.place]])if(v){const x=document.createElement(t);x.textContent=v;q('.k').append(x)}
const h=q('h1');h.textContent=c.title;q('p').textContent=c.line;q('.s').textContent=c.near;const m=q('.b img');m.src=mark;await m.decode()
// 긴 이름은 두 줄 안에 들어오게 줄인다
for(let z=spot?74:82;z>=40;z-=4){h.style.fontSize=z+'px';if(h.scrollWidth<=h.clientWidth&&h.offsetHeight<=z*1.16*2+2&&q('.t').scrollHeight<=(spot?330:630))break}},[c,c.photo.map(f=>uri(path.join(dir,'photo',path.basename(f)))),uri(path.join(dir,mark)),c.spot?uri(path.join(dir,'photo',c.spot)):''])
if(await p.evaluate(()=>document.querySelector('.t').scrollHeight>(document.body.className?330:630)))throw Error('글이 넘칩니다: '+c.title)
save(path.join(dir,c.file),await p.screenshot({type:'jpeg',quality:84}))}}))
console.log('미리보기 그림',cards.length+'장',((Date.now()-t0)/1000).toFixed(1)+'초')}finally{await b.close()}})().catch(e=>{console.log('[그림 오류]',e.message.slice(0,500));process.exitCode=1})

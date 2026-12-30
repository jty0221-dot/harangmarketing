const el=id=>document.getElementById(id);let timer;
function toast(t){el('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>el('toast').textContent='',3500)}
// 복사: 카톡 안에서도 되는 방식을 먼저 쓰고, 다 막히면 길게 눌러 복사할 창을 띄운다
async function copy(s,done){
 const t=document.createElement('textarea'),was=document.activeElement;let ok=false;
 t.value=s;t.readOnly=true;t.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';
 (document.querySelector('dialog[open]')||document.body).append(t);t.select();t.setSelectionRange(0,s.length);
 try{ok=document.execCommand('copy')}catch{}
 t.remove();was?.focus?.({preventScroll:true});
 if(!ok)try{await navigator.clipboard.writeText(s);ok=true}catch{}
 if(ok)return toast(done||'복사했어요. 대화방에 붙여 넣으세요.');
 const d=document.createElement('dialog');d.className='hand24';d.innerHTML='<p>글을 길게 눌러 복사해 주세요.</p><textarea readonly rows="4"></textarea><button type="button">닫기</button>';
 d.children[1].value=s;d.children[2].onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal();d.children[1].select()
}
// 휴대폰은 공유 창을 열고, PC와 공유 창이 없는 앱 안에서는 링크를 복사한다
async function share(title,url,text){
 if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share(text?{title,text,url}:{title,url});return}catch(e){if(e.name==='AbortError'||e.name==='InvalidStateError')return}}
 return copy(url,'링크를 복사했어요. 카톡 대화방에 붙여 넣으세요.')
}

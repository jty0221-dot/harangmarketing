const here=document.querySelector('[property="og:url"]').content;
el('share').onclick=()=>share(document.title,here);
el('fix').onclick=()=>copy(el('fix').dataset.text+'\n'+here,'양식을 복사했어요. 모임 카톡방에서 운영진에게 보내 주세요.');

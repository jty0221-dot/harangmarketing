'use client';

import {useEffect, useRef, useState} from 'react';
import {Play, Pause, RotateCcw} from 'lucide-react';
import s from './Film14.module.css';

type Props={film:string; name:string; steps:string[]; href:string; action:string};

export default function ServicePlayer({film,name,steps,href,action}:Props){
  const ref=useRef<HTMLVideoElement>(null);
  const manualPause=useRef(false);
  const [phase,setPhase]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [ended,setEnded]=useState(false);
  const [failed,setFailed]=useState(false);
  const src='/uhd51/'+film+'.mp4';
  function play(v:HTMLVideoElement) {
    if(!v.hasAttribute('src')) v.src=src;
    v.muted=true;
    void v.play().catch(()=>setPlaying(false));
  }
  useEffect(()=>{
    const v=ref.current!;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const data=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection;
    let visible=false, raf=0;
    function update() {
      if(!visible||document.hidden||motion.matches||data?.saveData){v.pause();return;}
      if(!manualPause.current&&!v.ended) play(v);
    }
    function paint(){
      const t=v.currentTime, pos=t%4;
      const z=motion.matches?0:Math.sin(Math.PI*pos/4)**2;
      v.style.transform='scale('+(1+.035*z)+')';
      const cut=Math.min(Math.abs(t-4),Math.abs(t-8));
      v.style.filter=motion.matches||cut>.19?'none':'brightness('+(0.77+.23*cut/.19)+')';
      v.parentElement!.style.setProperty('--pct',Math.min(100,t/12*100)+'%');
      setPhase(Math.min(2,Math.floor(t/4)));
      if(!v.paused&&!v.ended)raf=requestAnimationFrame(paint);
    }
    function sync(){cancelAnimationFrame(raf);paint();}
    const io=new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.22;update();},{threshold:[0,.22]});
    io.observe(v);
    v.addEventListener('playing',sync);
    v.addEventListener('seeked',sync);
    v.addEventListener('ended',sync);
    document.addEventListener('visibilitychange',update);
    motion.addEventListener('change',update);
    return ()=>{
      cancelAnimationFrame(raf); io.disconnect();
      v.removeEventListener('playing',sync);
      v.removeEventListener('seeked',sync);
      v.removeEventListener('ended',sync);
      document.removeEventListener('visibilitychange',update);
      motion.removeEventListener('change',update);
    };
  },[src]);
  function choose(n?:number){
    const v=ref.current!;
    if(n===undefined&&!v.paused){manualPause.current=true;v.pause();return;}
    manualPause.current=false;
    if(failed){setFailed(false);v.load();}
    if(!v.hasAttribute('src'))v.src=src;
    if(n!==undefined||v.ended)v.currentTime=(n??0)*4+.01;
    setEnded(false);play(v);
  }
  return <>
    <div className={s.screen}>
      <video ref={ref} aria-label={name+' 소개 · '+steps.join(', ')} preload="none" poster={'/uhd51/'+film+'.webp'} muted playsInline
        onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
        onEnded={()=>{setEnded(true);setPlaying(false);}} onError={()=>{setFailed(true);setPlaying(false);}}/>
      {phase===2&&<a href={href} aria-label={action} className={s.hotspot}/>}
      <div className={s.track}/>
    </div>
    <div className={s.steps}>
      <button type="button" className={s.control} aria-label={failed?'다시 불러오기':ended?'다시 보기':playing?'일시정지':'재생'} onClick={()=>choose()}>
        {ended||failed?<RotateCcw size={19}/>:playing?<Pause size={19}/>:<Play size={19}/>}
      </button>
      {steps.map((step,n)=><button key={n} type="button" aria-pressed={phase===n} onClick={()=>choose(n)}>{step}</button>)}
    </div>
  </>;
}

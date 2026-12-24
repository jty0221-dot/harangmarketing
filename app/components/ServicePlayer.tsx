'use client';

import {useEffect, useRef, useState} from 'react';
import {Play, Pause, RotateCcw, Maximize, Minimize, Volume2, VolumeX} from 'lucide-react';
import s from './Film14.module.css';

type Props={film:string; name:string; steps:string[]; agency?:boolean};

export default function ServicePlayer({film,name,steps,agency=false}:Props){
  const ref=useRef<HTMLVideoElement>(null);
  const player=useRef<HTMLDivElement>(null);
  const [fullscreen,setFullscreen]=useState(false);
  const [expandable,setExpandable]=useState(false);
  const manualPause=useRef(false);
  const [phase,setPhase]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [ended,setEnded]=useState(false);
  const [failed,setFailed]=useState(false);
  const [silent,setSilent]=useState(true);
  const seconds=agency?6:4;
  const src=(agency?'/agency59/':'/films53/')+film;
  const deferred = film.startsWith('services-');
  useEffect(()=>{
    const video=ref.current;
    if (!video || !deferred) return;
    const poster=new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting) return;
      if (!video.poster) video.poster=src+'.webp';
      poster.disconnect();
    },{rootMargin:'480px 0px'});
    poster.observe(video);
    return ()=>poster.disconnect();
  },[deferred,src]);
  function attach(v:HTMLVideoElement){
    if(v.hasAttribute('src'))return;
    const compact=window.matchMedia('(max-width: 900px)').matches;
    v.src=src+(compact?'-m':agency?'-hd':'')+'.mp4';
  }
  function play(v:HTMLVideoElement) {
    attach(v);

    void v.play().catch(()=>setPlaying(false));
  }
  async function expand(){
    const v=ref.current as HTMLVideoElement & {webkitEnterFullscreen?:()=>void};
    try {
      if(document.fullscreenElement===player.current){await document.exitFullscreen();return;}
      if(document.fullscreenEnabled && player.current?.requestFullscreen){
        await player.current.requestFullscreen();
        return;
      }
      if(v.webkitEnterFullscreen){
        if(v.readyState===0){
          v.addEventListener('loadedmetadata',()=>v.webkitEnterFullscreen?.(),{once:true});
          play(v);
        }else v.webkitEnterFullscreen();
      }
    }catch{setExpandable(false);}
  }
  useEffect(()=>{
    const v=ref.current!;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const data=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection;
    let visible=false;
    setExpandable(Boolean(document.fullscreenEnabled || 'webkitEnterFullscreen' in v));
    function changed(){setFullscreen(document.fullscreenElement===player.current);}
    document.addEventListener('fullscreenchange',changed);
    function update() {
      if(!visible||document.hidden||motion.matches||data?.saveData){v.pause();return;}
      if(!manualPause.current&&!v.ended) play(v);
    }
    let lastStep=-1;
    function sync(){
      player.current?.style.setProperty('--pct',Math.min(100,v.currentTime/(3*seconds)*100)+'%');
      const step=Math.min(2,Math.floor(v.currentTime/seconds));
      if (step!==lastStep) { lastStep=step;setPhase(step); }
    }
    const io=new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.22;update();},{threshold:[0,.22]});
    io.observe(v);
    v.addEventListener('timeupdate',sync);
    v.addEventListener('seeked',sync);
    v.addEventListener('ended',sync);
    document.addEventListener('visibilitychange',update);
    motion.addEventListener('change',update);
    return ()=>{
      io.disconnect();
      document.removeEventListener('fullscreenchange',changed);
      v.removeEventListener('timeupdate',sync);
      v.removeEventListener('seeked',sync);
      v.removeEventListener('ended',sync);
      document.removeEventListener('visibilitychange',update);
      motion.removeEventListener('change',update);
    };
  },[src,seconds]);
  function choose(n?:number){
    const v=ref.current!;
    if(n===undefined&&!v.paused){manualPause.current=true;v.pause();return;}
    manualPause.current=false;
    if(failed){setFailed(false);v.load();}
    attach(v);
    if(n!==undefined||v.ended)v.currentTime=(n??0)*seconds+.01;
    setEnded(false);play(v);
  }
  return <div ref={player} className={s.player} role="group" aria-label={name+' 영상'}>
    <div className={s.screen}>
      <video ref={ref} aria-label={name+' 소개 · '+steps.join(', ')} preload="none" poster={deferred?undefined:src+'.webp'} muted={silent} playsInline
        onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
        onEnded={()=>{setEnded(true);setPlaying(false);}} onError={()=>{setFailed(true);setPlaying(false);}}/>
    </div>
    <div aria-hidden="true" className={s.track}/>
    <div className={s.steps}>
      <button type="button" className={s.control} aria-label={failed?'다시 불러오기':ended?'다시 보기':playing?'일시정지':'재생'} onClick={()=>choose()}>
        {ended||failed?<RotateCcw size={19}/>:playing?<Pause size={19}/>:<Play size={19}/>}
      </button>
      {steps.map((step,n)=><button key={n} type="button" aria-pressed={phase===n} onClick={()=>choose(n)}>{step}</button>)}
      {agency&&<button type="button" className={s.control} aria-label={silent?'소리 켜기':'소리 끄기'} onClick={()=>{
        const v=ref.current!;
        v.muted=!silent;
        setSilent(!silent);
        if(silent&&v.paused)choose();
      }}>{silent?<VolumeX size={18}/>:<Volume2 size={18}/>}</button>}
      {expandable&&<button type="button" className={s.control} aria-label={fullscreen?'전체화면 종료':'전체화면'} onClick={expand}>
        {fullscreen?<Minimize size={18}/>:<Maximize size={18}/>}
      </button>}
    </div>
  </div>;
}

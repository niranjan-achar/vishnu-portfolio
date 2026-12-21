"use client";
import { useEffect, useRef, useState } from "react";
import { media, type Photo } from "../lib/photo";

export function Print({photo,large=false}:{photo:Photo;large?:boolean}) {
  if(photo.video)return <video muted playsInline preload="none" aria-label={photo.title} src={photo.imageUrl}/>;
  return <img alt={photo.title} width={photo.width} height={photo.height} loading="lazy" decoding="async"
    src={media(photo,large?1200:800)} srcSet={[480,800,1200,1800].map(w => media(photo,w)+" "+w+"w").join(", ")}
    sizes={large?"(max-width: 800px) 94vw, 83vw":"(max-width: 740px) 94vw, 48vw"}/>;
}
export default function Gallery({photos}:{photos:Photo[]}) {
  const [index,setIndex] = useState<number|null>(null);
  const [front,setFront]=useState(0);
  const [exit,setExit]=useState<{photo:Photo;dir:number;key:number}|null>(null);
  const start=useRef<{x:number;y:number}|null>(null),swiped=useRef(false);
  const current=front%Math.max(1,photos.length);
  function turn(dir:number){
    if(photos.length<2)return;
    setExit({photo:photos[current],dir,key:performance.now()});
    setFront((current+dir+photos.length)%photos.length);
  }
  const dialog = useRef<HTMLDialogElement>(null);
  const selected = index===null ? null : photos[index];
  const step = (n:number) => setIndex(i=>i===null?null:(i+n+photos.length)%photos.length);
  useEffect(()=>{
    const d=dialog.current;
    if(index===null || !d)return;
    if(!d.open)d.showModal();
    const before=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return ()=>{ document.body.style.overflow=before; };
  },[index]);
  return <>
    {photos.length>0&&<section className="photo-deck" aria-label="Photograph carousel" onKeyDown={e=>{
      if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();turn(e.key==="ArrowRight"?1:-1);}
    }}>
      <div className="deck-stage">
        {Array.from({length:Math.min(3,photos.length)},(_,depth)=>{
          const p=photos[(current+depth)%photos.length];
          return <div key={p.name} className={"deck-print depth-"+depth} aria-hidden={depth>0}>
            <Print photo={p} large/>
          </div>;
        })}
        {exit&&<div key={exit.key} className={"deck-print departing "+(exit.dir>0?"to-left":"to-right")} aria-hidden="true" onAnimationEnd={()=>setExit(null)}><Print photo={exit.photo} large/></div>}
        <button className="deck-open" aria-label={"Open "+photos[current].title}
          onPointerDown={e=>{if(!e.isPrimary)return;start.current={x:e.clientX,y:e.clientY};swiped.current=false;e.currentTarget.setPointerCapture(e.pointerId);}}
          onPointerCancel={()=>{start.current=null;}}
          onPointerUp={e=>{const s=start.current;start.current=null;if(!s)return;const dx=e.clientX-s.x;
            if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(e.clientY-s.y)){swiped.current=true;turn(dx<0?1:-1);}
          }}
          children={photos[current].video?<span className="playmark">Play video</span>:null} onClick={e=>{if(e.detail===0||!swiped.current)setIndex(current);swiped.current=false;}}/>
      </div>
      <div className="deck-controls"><button aria-label="Previous photograph" disabled={photos.length<2} onClick={()=>turn(-1)}>‹</button>
        <div aria-live="polite"><span>{current+1} / {photos.length}</span><strong>{photos[current].title}</strong></div>
        <button aria-label="Next photograph" disabled={photos.length<2} onClick={()=>turn(1)}>›</button></div>
    </section>}
    {photos.length===0&&<p>The gallery is being prepared.</p>}
    <dialog className="lightbox" ref={dialog} onClose={()=>setIndex(null)} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}
      onKeyDown={e=>{if(e.key==="ArrowLeft")step(-1); if(e.key==="ArrowRight")step(1);}} aria-label="Photograph viewer">
      {selected && <><div className="viewer-bar"><span>{selected.title}</span><button autoFocus onClick={()=>dialog.current?.close()}>Close ×</button></div>
        <div className="viewer-image">{selected.video?<video key={selected.version} autoPlay muted playsInline controls src={selected.imageUrl}/>:<Print photo={selected} large/>}</div>
        <div className="viewer-bar"><button onClick={()=>step(-1)}>Previous</button><span>{(index??0)+1} / {photos.length}</span><button onClick={()=>step(1)}>Next</button></div></>}
    </dialog>
  </>;
}


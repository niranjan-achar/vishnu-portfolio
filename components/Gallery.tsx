"use client";
import { useEffect, useRef, useState } from "react";
import { media, type Photo } from "../lib/photo";

export function Print({photo,large=false}:{photo:Photo;large?:boolean}) {
  return <img alt={photo.title} width={photo.width} height={photo.height} loading="lazy" decoding="async"
    src={media(photo,large?1200:800)} srcSet={[480,800,1200,1800].map(w => media(photo,w)+" "+w+"w").join(", ")}
    sizes={large?"(max-width: 800px) 94vw, 83vw":"(max-width: 740px) 94vw, 48vw"}/>;
}
export default function Gallery({photos}:{photos:Photo[]}) {
  const [index,setIndex] = useState<number|null>(null);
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
    <div className="prints">{photos.map((photo,i)=><button className="gallery-print" data-reveal key={photo.name} onClick={()=>setIndex(i)} aria-label={"Open "+photo.title}>
      <div className={"print-image "+(photo.height>photo.width?"vertical":"")}><Print photo={photo}/></div>
      <span className="caption"><span>{photo.title}</span><span className="expand" aria-hidden="true">⤢</span></span>
    </button>)}</div>
    {photos.length===0&&<p>The gallery is being prepared.</p>}
    <dialog className="lightbox" ref={dialog} onClose={()=>setIndex(null)} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}
      onKeyDown={e=>{if(e.key==="ArrowLeft")step(-1); if(e.key==="ArrowRight")step(1);}} aria-label="Photograph viewer">
      {selected && <><div className="viewer-bar"><span>{selected.title}</span><button autoFocus onClick={()=>dialog.current?.close()}>Close ×</button></div>
        <div className="viewer-image"><Print photo={selected} large/></div>
        <div className="viewer-bar"><button onClick={()=>step(-1)}>Previous</button><span>{(index??0)+1} / {photos.length}</span><button onClick={()=>step(1)}>Next</button></div></>}
    </dialog>
  </>;
}

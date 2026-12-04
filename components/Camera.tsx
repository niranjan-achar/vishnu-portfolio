"use client";
import { useEffect, useRef, useState } from "react";
import { media, type Photo } from "../lib/photo";
export default function Camera({photo}:{photo?:Photo}) {
  const section=useRef<HTMLElement>(null),canvas=useRef<HTMLCanvasElement>(null);
  const controls=useRef<ReturnType<typeof import("./camera-scene").makeCamera>|null>(null);
  const active=useRef(false),manual=useRef(false);
  const [value,setValue]=useState(15),[ready,setReady]=useState(false);
  useEffect(()=>{
    const el=section.current!,surface=canvas.current!;
    let disposed=false,loading=false;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const sync=()=>{
      if(!active.current || manual.current || reduced.matches)return;
      const r=el.getBoundingClientRect();
      setValue(Math.round(100*Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)))));
    };
    const observer=new IntersectionObserver(async ([entry])=>{
      active.current=entry.isIntersecting;
      if(!entry.isIntersecting)return;
      sync();
      if(loading)return;loading=true;
      try { const {makeCamera}=await import("./camera-scene"); if(disposed)return;
        controls.current=makeCamera(surface);setReady(true);
      } catch { /* Keep the accessible still camera illustration. */ }
    },{rootMargin:"100px"});
    observer.observe(el);window.addEventListener("scroll",sync,{passive:true});
    return ()=>{disposed=true;observer.disconnect();window.removeEventListener("scroll",sync);controls.current?.dispose();controls.current=null;};
  },[]);
  useEffect(()=>{if(ready)controls.current?.draw(value/100);},[value,ready]);
  return <section ref={section} className="camera-section" aria-labelledby="camera-title"><div className="wrap camera-inner">
    <div><p className="kicker"><i/> Camera study</p><h2 id="camera-title">Through<br/><em>the lens.</em></h2>
      <p>Turn the camera to explore its shape and bring a photograph into view.</p>
      <label className="rotation">Camera angle<input type="range" min="0" max="100" value={value} onChange={e=>{manual.current=true;setValue(Number(e.target.value));}}/></label>
    </div><div className="camera-stage">
      <div className="camera-illustration" aria-hidden="true" style={{visibility:ready?"hidden":"visible",transform:"rotateY("+((50-value)*0.55)+"deg)"}}><i/><b/></div>
      <canvas ref={canvas} role="img" aria-label="Interactive silver and black rangefinder camera"/>
      {photo&&<img className="lens-print" src={media(photo,800)} alt={photo.title} loading="lazy" style={{opacity:Math.max(0,(value-75)/25)}}/>}
    </div></div></section>;
}

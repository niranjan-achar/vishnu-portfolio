"use client";
import {useRef} from "react";

const handles=["nw","n","ne","e","se","s","sw","w"] as const;
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(n,max));
function adjust(base:number[],handle:string,dx:number,dy:number){
  let [l,t,r,b]=base;
  if(handle==="move"){
    dx=clamp(dx,-l,100-r);dy=clamp(dy,-t,100-b);
    return [l+dx,t+dy,r+dx,b+dy];
  }
  if(handle.includes("w"))l=clamp(l+dx,0,r-2);
  if(handle.includes("e"))r=clamp(r+dx,l+2,100);
  if(handle.includes("n"))t=clamp(t+dy,0,b-2);
  if(handle.includes("s"))b=clamp(b+dy,t+2,100);
  return [l,t,r,b];
}
export default function CropFrame({edges,change,disabled}:{edges:number[];change:(n:number[])=>void;disabled:boolean}){
  const drag=useRef<{handle:string;id:number;x:number;y:number;base:number[];rect:DOMRect}|null>(null);
  return <div className="crop-frame" style={{left:edges[0]+"%",top:edges[1]+"%",right:(100-edges[2])+"%",bottom:(100-edges[3])+"%"}}
    onPointerDown={e=>{
      if(disabled||!e.isPrimary||e.button!==0)return;
      const handle=(e.target as HTMLElement).closest("button")?.dataset.handle??"move";
      drag.current={handle,id:e.pointerId,x:e.clientX,y:e.clientY,base:[...edges],rect:e.currentTarget.parentElement!.getBoundingClientRect()};
      e.currentTarget.setPointerCapture(e.pointerId);
    }}
    onPointerMove={e=>{const d=drag.current;if(d&&d.id===e.pointerId)change(adjust(d.base,d.handle,(e.clientX-d.x)*100/d.rect.width,(e.clientY-d.y)*100/d.rect.height));}}
    onLostPointerCapture={()=>{drag.current=null;}}>
    {handles.map(h=><button key={h} type="button" data-handle={h} disabled={disabled} aria-label={"Resize crop "+h.toUpperCase()+" using arrow keys"}
      onKeyDown={e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();change(adjust(edges,h,Number(e.key==="ArrowRight")-Number(e.key==="ArrowLeft"),Number(e.key==="ArrowDown")-Number(e.key==="ArrowUp")));}}/>)}
  </div>;
}

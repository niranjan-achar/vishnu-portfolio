"use client";
import { useRef } from "react";
export default function Brand({logo}:{logo:string|null}) {
  const last = useRef(0);
  const open = () => { location.assign("/admin"); };
  return <div className="brand">
    <button className="brand-mark" aria-label="Studio logo. Double-click, double-tap, or press Enter for admin." title="Double-click for studio admin"
      onClick={e=>{if(e.detail===0)open();}}
      onPointerUp={e=>{if(e.button!==0)return; const now=performance.now(); if(last.current && now-last.current<520)open(); last.current=now;}}
      onDoubleClick={open}>
      {logo ? <img src={logo} alt="" width="52" height="52"/> : <span>VS</span>}
    </button>
    <a className="wordmark" href="/#top">Vishnu Shetty<span>Photography</span></a>
  </div>;
}

"use client";
import { useEffect, useRef } from "react";

export default function Brand() {
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (pending.current) clearTimeout(pending.current); }, []);
  return <a href="/#top" className="studio-wordmark" title="Home · Double-click for studio admin"
    onKeyDown={e=>{if(e.key==="Enter" && e.shiftKey){e.preventDefault();location.assign("/admin");}}}
    onClick={e=>{
      if(e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.detail===0)return;
      e.preventDefault();
      if(pending.current){
        clearTimeout(pending.current);
        pending.current=null;
        location.assign("/admin");
      }else{
        pending.current=setTimeout(()=>{pending.current=null;location.assign("/#top");},420);
      }
    }}>Vishography</a>;
}

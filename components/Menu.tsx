"use client";
import {useRef,useState,useEffect} from "react";
export default function Menu(){
  const [open,setOpen]=useState(false);
  const root=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!open)return;
    const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false);};
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);root.current?.querySelector("button")?.focus();}};
    document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
  },[open]);
  return <nav ref={root} className="menu" aria-label="Main navigation"><button type="button" aria-label="Navigation menu" aria-expanded={open} aria-controls="site-links" onClick={()=>setOpen(!open)}><i/><i/><i/></button>
    <div hidden={!open} id="site-links">{[["Home","top"],["Work","work"],["Contact","contact"],["About","about"]].map(([text,id])=><a key={id} href={"#"+id} onClick={()=>setOpen(false)}>{text}</a>)}</div></nav>;
}

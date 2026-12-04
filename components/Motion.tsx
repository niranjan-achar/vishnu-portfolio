"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
export default function Motion() {
  useEffect(()=>{
    gsap.registerPlugin(ScrollTrigger);
    const mm=gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)",()=>{
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach(el=>{
        gsap.from(el,{y:24,duration:0.55,ease:"power2.out",scrollTrigger:{trigger:el,start:"top 96%",once:true}});
      });
      const scroll={trigger:".hero",start:"top top",end:"bottom top",scrub:true};
      gsap.to(".tissue",{yPercent:-110,rotation:-8,scrollTrigger:scroll});
      gsap.to(".small-print",{yPercent:-16,rotation:1,scrollTrigger:scroll});
    });
    return ()=>mm.revert();
  },[]);
  return null;
}

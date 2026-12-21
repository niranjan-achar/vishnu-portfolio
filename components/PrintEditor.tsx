"use client";
import {useEffect,useRef,useState} from "react";
import CropFrame from "./CropFrame";
import {media,type Photo} from "../lib/photo";
export type EditTarget={photo:Photo;slot:"gallery"|"cover"|"inset"|"about"};
export default function PrintEditor({target,close,saved}:{target:EditTarget;close:()=>void;saved:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null),image=useRef<HTMLImageElement>(null);
  const [file,setFile]=useState(""),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const [edges,setEdges]=useState([0,0,100,100]);
  useEffect(()=>{dialog.current?.showModal();},[]);
  useEffect(()=>()=>{if(file)URL.revokeObjectURL(file);},[file]);
  const src=file||media(target.photo,3000);
  async function save(){
    const img=image.current;
    if(!img||!ready)return;
    setBusy(true);setError("");
    try{
      const [l,t,r,b]=edges;
      const w=img.naturalWidth*(r-l)/100,h=img.naturalHeight*(b-t)/100;
      let scale=Math.min(1,3000/Math.max(w,h));
      const canvas=document.createElement("canvas");
      let blob:Blob|null;
      do{
        canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
        const ctx=canvas.getContext("2d")!;
        ctx.fillStyle="white";ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(img,img.naturalWidth*l/100,img.naturalHeight*t/100,w,h,0,0,canvas.width,canvas.height);
        blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/jpeg",0.95));
        scale*=0.8;
      }while(blob&&blob.size>3_800_000);
      if(!blob)throw new Error("Could not prepare this photograph.");
      const q=new URLSearchParams({slot:target.slot,name:target.photo.name,v:target.photo.editVersion??target.photo.version});
      const res=await fetch("/api/admin/print?"+q,{method:"PUT",headers:{"x-photobook":"admin"},body:blob});
      if(!res.ok)throw new Error(await res.text());
      saved();
    }catch(e){setError(e instanceof Error?e.message:"Could not save.");}finally{setBusy(false);}
  }
  return <dialog ref={dialog} className="print-editor" aria-label="Photo editor" onCancel={e=>{e.preventDefault();if(!busy)close();}}>
    <h2>{target.slot==="gallery"?"Crop photograph":target.slot==="cover"?"Main hero photo":target.slot==="about"?"About me":"Inset hero photo"}</h2>
    {target.slot!=="gallery"&&<label className="upload-picker">Replace photo<input disabled={busy} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f){setFile(URL.createObjectURL(f));setReady(false);setEdges([0,0,100,100]);setError("");}}}/></label>}
    <div className="crop-stage"><img ref={image} crossOrigin="anonymous" src={src} alt="Crop preview" onLoad={()=>setReady(true)} onError={()=>{setReady(false);setError("Image could not be loaded.");}}/>
    <CropFrame edges={edges} change={setEdges} disabled={!ready||busy}/></div>
    <p className="crop-help">Drag the edges to crop. Drag inside to reposition.</p>
    <p role="status">{error}</p><button className="button primary" disabled={!ready||busy} onClick={save}>{busy?"Saving…":"Save photo"}</button> <button className="button outline" disabled={busy} onClick={close}>Cancel</button>
  </dialog>;
}


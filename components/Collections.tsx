import {useState} from "react";
import {media,type Photo,type Group} from "../lib/photo";

export default function Collections({groups,photos,save,dirty}:{groups:Group[];photos:Photo[];save:(groups:Group[])=>void;dirty:(v:boolean)=>void}){
  const [draft,setDraft]=useState<Group[]|null>(null);
  const [selected,select]=useState("featured");
  const [title,name]=useState("");
  const rows=draft??groups;
  const active=rows.find(g=>g.id===selected)??rows[0];
  const library=new Map(photos.map(p=>[p.version,p]));
  function update(next:Group[]){setDraft(next);dirty(true)}
  function change(g:Group,patch:Partial<Group>){update(rows.map(r=>r===g?{...g,...patch}:r))}
  function reorder<T,>(a:T[],from:number,to:number){
    const copy=a.slice();copy.splice(to,0,...copy.splice(from,1));return copy;
  }
  function arrows(i:number,length:number,move:(to:number)=>void,min=0){
    return <><button aria-label="Move earlier" disabled={i===min} onClick={()=>move(i-1)}>↑</button><button aria-label="Move later" disabled={i===length-1} onClick={()=>move(i+1)}>↓</button></>
  }
  return <div className="collections">
    <h2 className="studio-section-title">Categories</h2>
    <form onSubmit={e=>{e.preventDefault();if(!title.trim())return;const id=crypto.randomUUID();update([...rows,{id,title:title.trim(),hidden:false,items:[]}]);select(id);name("")}}>
      <input aria-label="New category" placeholder="Category name" maxLength={80} value={title} onChange={e=>name(e.target.value)}/><button>Add category</button>
    </form>
    {rows.map((g,i)=><div className="group-row" key={g.id} draggable={i>0} onDragStart={e=>e.dataTransfer.setData("text/plain",g.id)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const from=rows.findIndex(r=>r.id===e.dataTransfer.getData("text/plain"));if(i&&from>0)update(reorder(rows,from,i))}}>
      {i>0?<><span>⠿</span><input aria-label="Category title" maxLength={80} value={g.title} onChange={e=>change(g,{title:e.target.value})}/>{arrows(i,rows.length,to=>update(reorder(rows,i,to)),1)}</>:<strong>Selected work</strong>}
      <button aria-pressed={active===g} onClick={()=>select(g.id)}>Edit order ({g.items.length})</button>
      <button onClick={()=>change(g,{hidden:!g.hidden})}>{g.hidden?"Show":"Hide"}</button>
      {i>0&&<button onClick={()=>{if(confirm("Delete "+g.title+"? All files stay in the library."))update(rows.filter(r=>r!==g))}}>Delete</button>}
    </div>)}
    <h3>{active.title}</h3><p>Choose media below. Removing an item here keeps it in the library and other categories.</p>
    <div className="choices">{[...active.items,...photos.map(p=>p.version).filter(id=>!active.items.includes(id))].map((id,i)=>{
      const p=library.get(id);if(!p)return null;
      const included=i<active.items.length;
      return <div key={id}><button aria-pressed={included} onClick={()=>change(active,{items:included?active.items.filter(x=>x!==id):[...active.items,id]})}>
        {p.video?<video muted preload="metadata" src={p.imageUrl}/>:<img loading="lazy" src={media(p,480)} alt=""/>}
        {included?(i+1)+". ":"+ "}{p.name}</button>
        {included&&arrows(i,active.items.length,to=>change(active,{items:reorder(active.items,i,to)}))}
      </div>
    })}</div>
    {draft&&<div className="category-save"><button disabled={rows.some(g=>!g.title.trim())} onClick={()=>save(rows)}>Save categories</button><button onClick={()=>{setDraft(null);dirty(false)}}>Cancel</button></div>}
  </div>
}

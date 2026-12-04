import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function makeCamera(canvas:HTMLCanvasElement) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.7));
  const scene=new T.Scene();
  const view=new T.PerspectiveCamera(32,1,0.1,30);
  const body=new T.Group(); scene.add(body);
  const material=(color:number,metalness=0,roughness=0.5)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const metal=material(0xb8ab91,0.65), dark=material(0x292526,0.18,0.8), trim=material(0x514b44,0.65);
  const black=material(0x17181a), brass=material(0xb89c66,0.65), glass=material(0x193741,0.6,0.13);
  function part(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number) {
    const mesh=new T.Mesh(g,m); mesh.position.set(x,y,z); body.add(mesh); return mesh;
  }
  function box(w:number,h:number,d:number,m:T.Material,x:number,y:number,z:number) {
    return part(new RoundedBoxGeometry(w,h,d,3,0.04),m,x,y,z);
  }
  function disk(r:number,depth:number,m:T.Material,x:number,y:number,z:number,front=true) {
    const o=part(new T.CylinderGeometry(r,r,depth,64),m,x,y,z); if(front)o.rotation.x=Math.PI/2; return o;
  }
  box(3.35,1.77,0.8,dark,0,0,0); box(3.4,0.42,0.84,metal,0,0.72,0);
  box(3.4,0.13,0.84,metal,0,-0.84,0); box(0.46,1.29,0.23,black,-1.35,-0.12,0.38);
  box(0.68,0.32,0.13,trim,1,0.72,0.44); box(0.48,0.19,0.14,glass,1,0.72,0.48);
  box(0.68,0.11,0.5,trim,0,0.97,-0.03); disk(0.32,0.16,trim,-1.03,1,0,false);
  disk(0.17,0.12,brass,0.86,0.98,0.04,false);
  disk(0.78,0.13,metal,-0.12,-0.07,0.44); disk(0.69,0.57,black,-0.12,-0.07,0.72);
  for(let i=0;i<9;i++) disk(0.705,0.027,trim,-0.12,-0.07,0.52+i*0.058);
  disk(0.68,0.045,brass,-0.12,-0.07,1.025); disk(0.64,0.06,black,-0.12,-0.07,1.06);
  disk(0.47,0.02,trim,-0.12,-0.07,1.096); disk(0.43,0.018,glass,-0.12,-0.07,1.11);
  const optic=part(new T.SphereGeometry(0.32,40,20),glass,-0.12,-0.07,1.12); optic.scale.z=0.15;
  box(1.6,1.05,0.09,trim,0,-0.1,-0.43);
  scene.add(new T.HemisphereLight(0xfff2de,0x747b7c,2.9));
  const key=new T.DirectionalLight(0xffe2bd,3);key.position.set(-3,5,5);scene.add(key);
  const fill=new T.DirectionalLight(0xe9f9ff,2.3);fill.position.set(4,1,1);scene.add(fill);
  let progress=0.15;
  function draw(value:number) {
    progress=value;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w,h,false); view.aspect=w/h; view.updateProjectionMatrix();
    body.rotation.set(0.12-(value*0.08),-0.9+value*1.05,-0.075+value*0.075);
    view.position.set(0,0.42,Math.max(6.8,7.3/view.aspect)-value*1.2);
    view.lookAt(0,0,0);renderer.render(scene,view);
  }
  const resize=new ResizeObserver(()=>draw(progress));resize.observe(canvas);draw(progress);
  return {draw,dispose(){
    resize.disconnect();
    body.traverse(obj=>{if(obj instanceof T.Mesh)obj.geometry.dispose();});
    [metal,dark,trim,black,brass,glass].forEach(m=>m.dispose());renderer.dispose();
  }};
}

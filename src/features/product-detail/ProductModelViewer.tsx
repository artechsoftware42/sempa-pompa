"use client";

import {useEffect,useRef,useState} from "react";
import type {Locale} from "@/lib/content/about-us";

const labels={
 en:{loading:"Loading 3D model…",failed:"The 3D model could not be loaded.",missing:"No 3D model has been added for this product yet.",retry:"Try again",reset:"Reset view",help:"Drag to rotate · Scroll or pinch to zoom · Two fingers to move",view:"Interactive 3D view"},
 tr:{loading:"3D model yükleniyor…",failed:"3D model yüklenemedi.",missing:"Bu ürüne henüz bir 3D model eklenmemiş.",retry:"Tekrar dene",reset:"Görünümü sıfırla",help:"Sürükleyerek döndür · Kaydırarak veya iki parmakla yakınlaştır · İki parmakla taşı",view:"Etkileşimli 3D görünüm"},
 es:{loading:"Cargando modelo 3D…",failed:"No se pudo cargar el modelo 3D.",missing:"Este producto aún no tiene un modelo 3D.",retry:"Reintentar",reset:"Restablecer vista",help:"Arrastra para girar · Rueda o pellizca para ampliar · Dos dedos para mover",view:"Vista 3D interactiva"},
 ru:{loading:"Загрузка 3D-модели…",failed:"Не удалось загрузить 3D-модель.",missing:"Для этого продукта ещё не добавлена 3D-модель.",retry:"Повторить",reset:"Сбросить вид",help:"Перетаскивайте для вращения · Колесо или жест для масштаба · Два пальца для перемещения",view:"Интерактивный 3D-просмотр"},
};

/** Only mounted while the product dialog is open; owns and releases its WebGL resources. */
export default function ProductModelViewer({src,productName,locale}:{src:string;productName:string;locale:Locale}){
 const host=useRef<HTMLDivElement>(null),reset=useRef<()=>void>(()=>{});
 const [state,setState]=useState<"loading"|"ready"|"error">("loading"),[attempt,setAttempt]=useState(0);
 const copy=labels[locale];
 useEffect(()=>{
  const element=host.current;if(!element||!src)return;
  let disposed=false;
  const release:(()=>void)[]=[];
  setState("loading");
  void (async()=>{
   const [THREE,{GLTFLoader},{OrbitControls},{RoomEnvironment},{MeshoptDecoder}]=await Promise.all([
    import("three"),import("three/examples/jsm/loaders/GLTFLoader.js"),import("three/examples/jsm/controls/OrbitControls.js"),
    import("three/examples/jsm/environments/RoomEnvironment.js"),import("three/examples/jsm/libs/meshopt_decoder.module.js"),
   ]);
   if(disposed)return;
   const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
   release.push(()=>{renderer.setAnimationLoop(null);renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();});
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
   renderer.outputColorSpace=THREE.SRGBColorSpace;
   renderer.toneMapping=THREE.ACESFilmicToneMapping;
   renderer.domElement.tabIndex=0;
   renderer.domElement.setAttribute("aria-label",productName+" — "+copy.view);
   renderer.domElement.style.touchAction="none";
   renderer.domElement.style.display="block";
   element.appendChild(renderer.domElement);
   const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.01,1000);
   const controls=new OrbitControls(camera,renderer.domElement);
   controls.enableDamping=true;controls.enablePan=true;controls.listenToKeyEvents(renderer.domElement);
   release.push(()=>controls.dispose());
   const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer);
   const environment=pmrem.fromScene(room,.04);scene.environment=environment.texture;
   room.dispose();pmrem.dispose();release.push(()=>environment.dispose());
   scene.add(new THREE.HemisphereLight(0xffffff,0x5175a1,2));
   const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(4,6,8);scene.add(light);
   let radius=1,loaded=false;
   const fit=()=>{
    const vertical=THREE.MathUtils.degToRad(camera.fov),horizontal=2*Math.atan(Math.tan(vertical/2)*camera.aspect);
    const distance=radius/Math.sin(Math.min(vertical,horizontal)/2)*1.12;
    controls.target.set(0,0,0);camera.position.copy(new THREE.Vector3(.7,.4,1).normalize().multiplyScalar(distance));
    camera.near=Math.max(radius/1000,.0001);camera.far=distance+radius*100;camera.updateProjectionMatrix();
    controls.minDistance=radius*1.15;controls.maxDistance=distance*5;controls.update();controls.saveState();
   };
   reset.current=fit;
   const resize=()=>{
    const width=element.clientWidth,height=element.clientHeight;if(!width||!height)return;
    renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();if(loaded)fit();
   };
   const observer=new ResizeObserver(resize);observer.observe(element);release.push(()=>observer.disconnect());resize();
   renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera);});
   const disposeModel=(model:import("three").Object3D)=>{
    const textures=new Set<import("three").Texture>();
    model.traverse(object=>{if(object instanceof THREE.Mesh){object.geometry.dispose();for(const material of Array.isArray(object.material)?object.material:[object.material]){for(const value of Object.values(material))if(value instanceof THREE.Texture)textures.add(value);material.dispose();}}});
    textures.forEach(texture=>texture.dispose());
   };
   const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
   loader.load(src,gltf=>{
    if(disposed){disposeModel(gltf.scene);return;}
    const box=new THREE.Box3().setFromObject(gltf.scene),center=box.getCenter(new THREE.Vector3());
    radius=box.getSize(new THREE.Vector3()).length()/2;
    if(!Number.isFinite(radius)||radius<=0){disposeModel(gltf.scene);setState("error");return;}
    gltf.scene.position.sub(center);scene.add(gltf.scene);release.push(()=>disposeModel(gltf.scene));
    loaded=true;fit();setState("ready");
   },undefined,()=>{if(!disposed)setState("error");});
  })().catch(()=>{if(!disposed)setState("error");});
  return()=>{disposed=true;reset.current=()=>{};release.reverse().forEach(dispose=>dispose());};
 },[src,productName,copy.view,attempt]);
 return <div className="mt-3 min-w-0">
  <div className="relative h-[min(58dvh,540px)] min-h-[180px] overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_center,#fff9,#cde7ff40)]" aria-busy={!!src&&state==="loading"}>
   <div ref={host} className="absolute inset-0 cursor-grab active:cursor-grabbing"/>
   {(!src||state!=="ready")&&<div role="status" aria-live="polite" className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-5 text-center text-[14px] text-[#0d5792]">
    {!!src&&state==="loading"&&<span aria-hidden="true" className="size-10 rounded-full border-2 border-[#9eb7d0]/35 border-t-[#005eff] motion-safe:animate-spin"/>}
    <p>{!src?copy.missing:state==="loading"?copy.loading:copy.failed}</p>
    {!!src&&state==="error"&&<button type="button" onClick={()=>setAttempt(value=>value+1)} className="cursor-pointer rounded-full border border-[#9eb7d0] bg-white/50 px-5 py-2 hover:bg-white focus-visible:outline-2 focus-visible:outline-[#005eff]">{copy.retry}</button>}
   </div>}
  </div>
  <div className="mt-3 flex min-w-0 flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
   <p className="min-w-0 text-[12px] leading-relaxed text-[#648caa]">{copy.help}</p>
   <button type="button" disabled={!src||state!=="ready"} onClick={()=>reset.current()} className="shrink-0 cursor-pointer rounded-full border border-[#9eb7d0]/60 bg-white/40 px-4 py-2 text-[12px] text-[#0d5792] hover:bg-white/80 focus-visible:outline-2 focus-visible:outline-[#005eff] disabled:cursor-default disabled:opacity-40">{copy.reset}</button>
  </div>
 </div>;
}

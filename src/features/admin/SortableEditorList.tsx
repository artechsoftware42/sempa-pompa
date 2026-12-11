"use client";
import {useEffect,useRef,useState,type ReactNode,type PointerEvent} from "react";
import {LuGripVertical} from "react-icons/lu";
import {editorItemSignature,reconcileEditorKeys} from "@/lib/content/editor-order";
import type {JsonValue} from "@/lib/content/about-us";

type Drag={from:number;to:number;x:number;y:number;startX:number;startY:number;active:boolean};
export default function SortableEditorList({items,canMove,onMove,renderItem,searching=false}:{items:JsonValue[];canMove:(item:JsonValue,index:number)=>boolean;onMove:(from:number,to:number)=>void;renderItem:(item:JsonValue,index:number,handle:ReactNode)=>ReactNode;searching?:boolean}){
 const signatures=items.map(editorItemSignature),signature=JSON.stringify(signatures);
 const [storedKeys,setStoredKeys]=useState(()=>({signatures,signature,keys:items.map((_,index)=>index),next:items.length}));
 let rowKeys=storedKeys;if(storedKeys.signature!==signature){rowKeys=reconcileEditorKeys(storedKeys,signatures);setStoredKeys(rowKeys);}
 const root=useRef<HTMLDivElement>(null),drag=useRef<Drag|null>(null),frame=useRef(0);
 const [visual,setVisual]=useState<Drag|null>(null),[announcement,setAnnouncement]=useState("");
 const available=items.map((item,index)=>canMove(item,index)?index:-1).filter(index=>index>=0);
 function targetAt(y:number){let best=drag.current?.from??0,distance=Infinity;for(const child of Array.from(root.current?.children??[])){if(!(child instanceof HTMLElement)||!child.hasAttribute("data-sort-index")||!child.getClientRects().length)continue;const index=Number(child.dataset.sortIndex);if(!available.includes(index))continue;const rect=(child.querySelector("[data-editor-card-header]")??child).getBoundingClientRect(),delta=Math.abs(y-(rect.top+rect.bottom)/2);if(delta<distance){distance=delta;best=index;}}return best;}
 function stop(){cancelAnimationFrame(frame.current);drag.current=null;setVisual(null);}
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
 function scroll(){const current=drag.current;if(!current?.active)return;const margin=72,delta=current.y<margin?-Math.ceil((margin-current.y)/7):current.y>window.innerHeight-margin?Math.ceil((current.y-window.innerHeight+margin)/7):0;if(delta){window.scrollBy({top:Math.max(-16,Math.min(16,delta)),behavior:"instant"});current.to=targetAt(current.y);setVisual({...current});}frame.current=requestAnimationFrame(scroll);}
 function start(event:PointerEvent<HTMLButtonElement>,index:number){if(searching||available.length<2||!canMove(items[index],index)||(event.pointerType==="mouse"&&event.button!==0))return;event.preventDefault();event.stopPropagation();drag.current={from:index,to:index,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,active:false};event.currentTarget.setPointerCapture(event.pointerId);}
 function move(event:PointerEvent<HTMLButtonElement>){const current=drag.current;if(!current)return;event.preventDefault();current.x=event.clientX;current.y=event.clientY;if(!current.active){if(Math.hypot(current.x-current.startX,current.y-current.startY)<6)return;current.active=true;frame.current=requestAnimationFrame(scroll);}current.to=targetAt(current.y);setVisual({...current});}
 function finish(event:PointerEvent<HTMLButtonElement>){const current=drag.current;if(!current)return;event.preventDefault();if(current.active&&current.from!==current.to){onMove(current.from,current.to);setAnnouncement("Kart "+(current.to+1)+". sıraya taşındı.");}stop();}
 return <div ref={root} className="space-y-4" data-sortable-editor-list>
  {items.map((item,index)=>{const key=item&&typeof item==="object"&&!Array.isArray(item)&&typeof item.id==="string"?"id:"+item.id:"row:"+rowKeys.keys[index];const movable=canMove(item,index),disabled=searching||available.length<2;const handle=movable?<button type="button" disabled={disabled} aria-label="Kartı sürükleyerek sırala. Klavyede yukarı ve aşağı okları da kullanabilirsiniz." aria-keyshortcuts="ArrowUp ArrowDown Home End" title={searching?"Sıralamak için aramayı temizleyin":"Sürükleyerek sırala"} className="ml-3 flex size-8 shrink-0 touch-none select-none items-center justify-center rounded-lg text-[#279d84] hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-[#16816a] disabled:cursor-default disabled:opacity-30 sm:ml-4 cursor-grab active:cursor-grabbing" onPointerDown={event=>start(event,index)} onPointerMove={move} onPointerUp={finish} onPointerCancel={stop} onLostPointerCapture={()=>{if(drag.current)stop();}} onKeyDown={event=>{if(disabled||!["ArrowUp","ArrowDown","Home","End"].includes(event.key))return;event.preventDefault();const rank=available.indexOf(index),next=event.key==="Home"?available[0]:event.key==="End"?available.at(-1)!:available[Math.max(0,Math.min(available.length-1,rank+(event.key==="ArrowUp"?-1:1)))];if(next!==index){onMove(index,next);setAnnouncement("Kart "+(next+1)+". sıraya taşındı.");}}}><LuGripVertical aria-hidden="true" size={18}/></button>:null;
   const content=renderItem(item,index,handle);if(!content)return null;return <div key={key} data-sort-index={index} className={"relative "+(visual?.active&&visual.from===index?"opacity-45":"")}>
    {visual?.active&&visual.to===index&&visual.from!==index&&<div aria-hidden="true" className={"pointer-events-none absolute inset-x-2 z-10 h-0.5 rounded-full bg-[#13b797] shadow-[0_0_7px_#13b79755] "+(visual.to<visual.from?"-top-2":"-bottom-2")}/>}{content}
   </div>;})}
  {visual?.active&&<div aria-hidden="true" className="pointer-events-none fixed z-[90] rounded-xl border border-[#a0dec9] bg-[#ecfff7] px-4 py-3 text-xs font-medium text-[#176c59] shadow-xl" style={{left:Math.max(8,Math.min(visual.x+14,window.innerWidth-155)),top:Math.max(8,Math.min(visual.y+14,window.innerHeight-55))}}>Kartı buraya bırakın · {visual.to+1}</div>}
  <span className="sr-only" role="status" aria-live="polite">{announcement}</span>
 </div>;
}

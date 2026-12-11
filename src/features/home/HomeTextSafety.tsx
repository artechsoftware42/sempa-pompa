"use client";
import {useEffect} from 'react';
/** Fits only explicitly bounded Home copy; never changes GSAP transforms or scrolling. */
export default function HomeTextSafety(){
 useEffect(()=>{
  const root=document.querySelector<HTMLElement>('[data-home-page]');if(!root)return;
  const originals=new Map<HTMLElement,string>(),widths=new WeakMap<HTMLElement,number>(),signatures=new WeakMap<HTMLElement,string>();let frame=0,disposed=false;
  const fit=(el:HTMLElement)=>{
   if(!el.clientWidth||!el.getClientRects().length)return;
   const signature=()=>[innerWidth,innerHeight,el.clientWidth,el.textContent,document.fonts.status].join('|');
   if(signatures.get(el)===signature())return;
   if(!originals.has(el))originals.set(el,el.style.fontSize);
   el.style.fontSize=originals.get(el)!;
   const css=getComputedStyle(el),base=parseFloat(css.fontSize),lineHeight=parseFloat(css.lineHeight)||base*1.1,lines=Number(el.dataset.homeFit)||1;
   let bound=el.dataset.homeHeight?Number(el.dataset.homeHeight):lineHeight*lines;
   if(css.position==='absolute')for(const next of Array.from(el.parentElement?.children??[])){
    if(!(next instanceof HTMLElement)||next===el||getComputedStyle(next).position!=='absolute')continue;
    const overlap=next.offsetLeft<el.offsetLeft+el.offsetWidth&&next.offsetLeft+next.offsetWidth>el.offsetLeft;
    if(overlap&&next.offsetTop>el.offsetTop)bound=Math.min(bound,Math.max(lineHeight,next.offsetTop-el.offsetTop-12));
   }
   el.style.setProperty('--home-text-height',(bound+base*.18)+'px');
   const widthOnly=el.dataset.homeFitMode==='width';
   let size=base;
   // Read unconstrained text height, so clamping cannot hide an overflow measurement.
   const height=el.style.height,minHeight=el.style.minHeight;el.style.height='auto';el.style.minHeight='0';
   el.style.setProperty('-webkit-line-clamp','unset');
   for(let i=0;i<12&&(el.scrollWidth>el.clientWidth+1||(!widthOnly&&el.scrollHeight>bound+base*.18));i++){
    size=Math.max(base*.72,size*.94);el.style.fontSize=size+'px';if(size<=base*.72)break;
   }
   el.style.height=height;el.style.minHeight=minHeight;
   const fittedLineHeight=parseFloat(getComputedStyle(el).lineHeight)||size*1.1;
   el.style.setProperty('--home-text-lines',String(Math.max(1,Math.floor(bound/fittedLineHeight))));
   el.style.removeProperty('-webkit-line-clamp');
   signatures.set(el,signature());
  };
  const resize=new ResizeObserver(entries=>{let changed=false;for(const e of entries){if(widths.get(e.target as HTMLElement)!==e.contentRect.width){widths.set(e.target as HTMLElement,e.contentRect.width);changed=true;}}if(changed)schedule();});
  const scan=()=>{frame=0;if(disposed)return;root.querySelectorAll<HTMLElement>('[data-home-fit]').forEach(el=>{if(!originals.has(el))resize.observe(el);fit(el);});};
  function schedule(){if(!frame)frame=requestAnimationFrame(scan);}
  const changes=new MutationObserver(schedule);changes.observe(root,{childList:true,subtree:true,characterData:true});window.addEventListener('resize',schedule);document.fonts.ready.then(()=>{if(!disposed)schedule();});schedule();
  return()=>{disposed=true;cancelAnimationFrame(frame);changes.disconnect();resize.disconnect();window.removeEventListener('resize',schedule);};
 },[]);
 return <style>{`
 
[data-home-page] [data-home-fit="1"]{--home-text-lines:1}
[data-home-page] [data-home-fit="2"]{--home-text-lines:2}
[data-home-page] [data-home-fit="3"]{--home-text-lines:3}
[data-home-page] [data-home-fit="4"]{--home-text-lines:4}
[data-home-page] [data-home-fit="5"]{--home-text-lines:5}
[data-home-page] [data-home-fit="6"]{--home-text-lines:6}
[data-home-page] [data-home-fit="7"]{--home-text-lines:7}
 [data-home-page] :is(h1,h2,h3,p){overflow-wrap:anywhere;min-width:0}
 [data-home-page] [data-home-fit]{overflow:hidden;overflow-wrap:anywhere;max-height:var(--home-text-height,calc(1.12em * var(--home-text-lines,4)));text-overflow:ellipsis}
 [data-home-page] [data-home-fit-mode="width"]{max-height:none;overflow:visible}
 [data-home-page] [data-home-fit]:not([data-home-fit-mode="width"]){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:var(--home-text-lines,20)}
 [data-home-page] [data-home-button-label]{max-width:calc(100% - 64px)}
 [data-home-page] [data-home-nowrap]{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
 `}</style>;
}

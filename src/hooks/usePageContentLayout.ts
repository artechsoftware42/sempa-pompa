"use client";
import {useLayoutEffect} from "react";
type Page="about-us"|"all-products"|"contact"|"e-mission"|"green-pump"|"global"|"news-detail"|"quality"|"sustainability";
/** Measure content, not animated transforms. Defaults stay untouched until content needs space. */
export function usePageContentLayout(page:Page){
 useLayoutEffect(()=>{
  const root=document.querySelector<HTMLElement>(`[data-content-page="${page}"]`);if(!root)return;
  let frame=0,disposed=false,width=root.clientWidth;
  let baselines=new WeakMap<HTMLElement,{height:number;tops:number[]}>();
  const originals=new Map<HTMLElement,Map<string,string>>();const filters=new Set<HTMLElement>();
  function write(el:HTMLElement,property:string,value:string|null){
   if(!originals.has(el))originals.set(el,new Map());const saved=originals.get(el)!;if(!saved.has(property))saved.set(property,el.style.getPropertyValue(property));
   const next=value??saved.get(property)!;if(el.style.getPropertyValue(property)===next)return;
   if(next)el.style.setProperty(property,next);else el.style.removeProperty(property);
  }
  function length(el:HTMLElement,property:string,value:number|null){write(el,property,value===null?null:Math.ceil(value)+"px");}
  function reset(){for(const filter of filters)filter.removeAttribute("data-content-long-filter");filters.clear();for(const [el,properties]of originals)for(const [name,value]of properties){if(value)el.style.setProperty(name,value);else el.style.removeProperty(name);}originals.clear();baselines=new WeakMap();}
  const all=(selector:string)=>Array.from(root!.querySelectorAll<HTMLElement>(selector));
  function baseline(stage:HTMLElement,cards:HTMLElement[]=[]){let saved=baselines.get(stage);if(!saved){saved={height:stage.clientHeight,tops:cards.map(card=>card.offsetTop)};baselines.set(stage,saved);}return saved;}
  function expandHero(selector:string,content: string){
   const hero=root!.querySelector<HTMLElement>(selector);if(!hero)return;
   const boxes=Array.from(hero.querySelectorAll<HTMLElement>(content));
   const top=(el:HTMLElement)=>{let y=0,current:HTMLElement|null=el;while(current){y+=current.offsetTop;current=current.offsetParent as HTMLElement|null;}return y;};
   const bottom=Math.max(hero.clientHeight,...boxes.map(el=>top(el)-top(hero)+Math.max(el.offsetHeight,el.scrollHeight)));
   const overflow=bottom-hero.clientHeight;
   if(overflow>8){length(hero,"--content-hero-height",parseFloat(getComputedStyle(hero).height)+overflow+16);}
  }
  function measure(){
   frame=0;if(disposed||!root!.isConnected)return;
   if(page==="about-us"){
    expandHero('[aria-labelledby="about-hero-title"]','h1,[aria-label="Our capabilities"],h1 ~ div:last-child');
    const stage=root!.querySelector<HTMLElement>('[data-about-glance]'),cards=all('[data-about-glance] article');
    if(stage&&cards.length&&getComputedStyle(cards[0]).position==="absolute"){
     const base=baseline(stage,cards);
     for(const card of cards){
      const heights=Array.from(card.children).map(child=>{const el=child as HTMLElement,style=getComputedStyle(el),children=Array.from(el.children) as HTMLElement[];return parseFloat(style.paddingTop)+parseFloat(style.paddingBottom)+(parseFloat(style.rowGap)||0)*Math.max(0,children.length-1)+children.reduce((sum,node)=>{const st=getComputedStyle(node);return sum+Math.max(node.offsetHeight,node.scrollHeight)+parseFloat(st.marginTop)+parseFloat(st.marginBottom);},0);});
      const needed=Math.max(...heights)+2;length(card,"--content-scale-card-height",needed>194*(base.height/720)+3?needed:null);
     }
     const gap=24,top=base.tops.slice();
     for(let i=2;i<cards.length;i++)top[i]=Math.max(top[i]??0,top[i-2]+cards[i-2].offsetHeight+gap);
     const originalBottom=Math.max(...base.tops.map((y)=>y+194*(base.height/720))),tail=Math.max(0,base.height-originalBottom);
     const height=Math.max(base.height,...cards.map((card,i)=>top[i]+card.offsetHeight+tail));
     length(stage,"--content-glance-height",height>base.height+1?height:null);
     cards.forEach((card,i)=>length(card,"top",height>base.height+1?top[i]:null));
    }
   }
   if(page==="all-products")for(const card of all('[data-product-card]')){
    const title=card.querySelector<HTMLElement>('h2'),surface=card.querySelector<HTMLElement>('[data-product-surface]');if(!title||!surface)continue;
    const base=card.clientWidth*350/288,style=getComputedStyle(surface),heading=getComputedStyle(title);
    const needed=Math.max(title.offsetHeight,title.scrollHeight)+parseFloat(heading.marginBottom)+parseFloat(style.paddingTop)+parseFloat(style.paddingBottom)+base*.5;
    length(card,"--content-product-height",needed>base+1?needed:null);
   }
   if(page==="contact"){
    const hero=root!.querySelector<HTMLElement>('.contact-hero'),title=root!.querySelector<HTMLElement>('.contact-title'),logistics=root!.querySelector<HTMLElement>('.contact-logistics');
    if(hero&&title&&logistics){const floor=title.offsetTop+title.offsetHeight+32,original=baseline(logistics,[logistics]).tops[0];length(logistics,"--content-logistics-top",floor>original?floor:null);}
   }
   if(page==="contact")expandHero('.contact-hero','.contact-title,.contact-logistics-inner');
   if(page==="e-mission"){
    const hero=root!.querySelector<HTMLElement>('.emission-hero'),intro=root!.querySelector<HTMLElement>('.emission-introduction'),title=root!.querySelector<HTMLElement>('.emission-title');
    if(hero&&intro&&title&&getComputedStyle(intro).position==="absolute"&&getComputedStyle(intro).top!=="auto"){
     const floor=title.offsetTop+title.offsetHeight+100;if(intro.offsetTop<floor)length(hero,"--content-hero-height",parseFloat(getComputedStyle(hero).height)+floor-intro.offsetTop);
    }
   }
   if(page==="e-mission")expandHero('.emission-hero','.emission-introduction');
   if(page==="news-detail"){
    const album=root!.querySelector<HTMLElement>('.tw-detail-album'),body=root!.querySelector<HTMLElement>('.tw-detail-blueCard');
    if(album&&body)length(body,"--content-album-clearance",album.offsetHeight?album.offsetTop+album.offsetHeight-body.offsetTop+20:null);
   }
   if(page==="quality"){
    const stage=root!.querySelector<HTMLElement>('.quality-inspection-slider'),body=root!.querySelector<HTMLElement>('.quality-stage-content'),footer=root!.querySelector<HTMLElement>('.quality-stage-footer');
    if(stage&&body&&footer)length(stage,"--content-quality-height",getComputedStyle(footer).position==="absolute"?body.offsetHeight+footer.offsetHeight+45:null);
   }
   if(page==="global")for(const button of all('[data-sector-filters] button'))if(button.scrollWidth>button.clientWidth+2){filters.add(button);button.setAttribute("data-content-long-filter","true");}
   if(page==="green-pump"){
    const stage=root!.querySelector<HTMLElement>('[data-benefit-stage]'),active=stage?.querySelector<HTMLElement>('article[data-active="true"]');
    if(stage&&active){
     const copy=Array.from(active.querySelectorAll<HTMLElement>('[data-benefit-copy]')).find(el=>getComputedStyle(el).position!=="absolute");
     if(copy){const title=copy.querySelector<HTMLElement>('h3'),description=copy.querySelector<HTMLElement>('[data-benefit-description]');
      const extra=Math.max(0,(title?.offsetHeight??80)-80),more=Math.max(0,(description?.offsetHeight??0)-207);
      length(stage,"--content-benefit-title-extra",extra);length(stage,"--content-benefit-extra",extra+more);
     }
    }
   }
   if(page==="sustainability"){
    const stage=root!.querySelector<HTMLElement>('[data-impact-stage]'),track=root!.querySelector<HTMLElement>('[aria-label="Sustainability impact"]'),cards=all('[data-impact-card]');
    if(stage&&track&&cards.length){const base=baseline(stage),desktop=getComputedStyle(track).display==="contents";
     if(desktop){
      const unit=base.height/800,gap=32*unit,byIndex=new Map(cards.map(card=>[Number(card.dataset.impactLayout),card]));
      const tops=[.14,.04,.14,.60,0,.60].map(ratio=>ratio*base.height);
      tops[4]=base.height-(byIndex.get(4)?.offsetHeight??240*unit);
      const firstBottom=Math.max(...[0,1,2].map(i=>tops[i]+(byIndex.get(i)?.offsetHeight??0)));
      for(const i of [3,4,5])tops[i]=Math.max(tops[i],firstBottom+gap);
      const needed=Math.max(base.height,...cards.map(card=>tops[Number(card.dataset.impactLayout)]+card.offsetHeight));
      length(stage,"--content-impact-height",needed>base.height+1?needed:null);length(stage,"--content-impact-shift",null);
      cards.forEach(card=>{const expanded=needed>base.height+1;length(card,"top",expanded?tops[Number(card.dataset.impactLayout)]:null);write(card,"bottom",expanded?"auto":null);});
     }else{
      cards.forEach(card=>{length(card,"top",null);write(card,"bottom",null);});
      const extra=Math.max(0,...cards.map(card=>card.offsetHeight-parseFloat(getComputedStyle(card).minHeight)));
      length(stage,"--content-impact-height",extra>1?base.height+extra:null);length(stage,"--content-impact-shift",extra>1?extra:null);
     }
    }
   }
  }
  function schedule(){if(!frame&&!disposed)frame=requestAnimationFrame(measure);}
  const observed=new WeakSet<Element>();
  const contentObserver=new ResizeObserver(schedule);
  function observeContent(){for(const el of root!.querySelectorAll('h1,h2,h3,p,article,[data-benefit-copy],.quality-stage-content,.quality-stage-footer,.tw-detail-album,.contact-logistics-inner'))if(!observed.has(el)){observed.add(el);contentObserver.observe(el);}}
  const widthObserver=new ResizeObserver(()=>{if(Math.abs(root!.clientWidth-width)>1){width=root!.clientWidth;reset();schedule();}});widthObserver.observe(root);
  // Decorative text updates do not change flow geometry. Resetting measurements
  // for every scramble frame briefly removes content clearance and shakes the page.
  const mutations=new MutationObserver(records=>{
   const changesLayout=records.some(record=>{
    const target=record.target instanceof Element?record.target:record.target.parentElement;
    return !target?.closest("[data-content-layout-ignore]");
   });
   if(!changesLayout)return;
   reset();observeContent();schedule();
  });mutations.observe(root,{childList:true,subtree:true,characterData:true});
  document.fonts.addEventListener('loadingdone',schedule);void document.fonts.ready.then(schedule);
  observeContent();measure();
  return()=>{disposed=true;cancelAnimationFrame(frame);contentObserver.disconnect();widthObserver.disconnect();mutations.disconnect();document.fonts.removeEventListener('loadingdone',schedule);reset();};
 },[page]);
}

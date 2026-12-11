"use client";
import {assetCategory,MEDIA_CATEGORIES,type LibraryAsset,type MediaCategoryFilter} from "@/lib/content/media-library";
export default function MediaCategoryTabs({items,value,onChange}:{items:LibraryAsset[];value:MediaCategoryFilter;onChange:(value:MediaCategoryFilter)=>void}){
 const tabs=[{id:"all" as const,label:"Tümü"},...MEDIA_CATEGORIES];
 return <div role="group" aria-label="Medya kategorileri" className="flex flex-wrap gap-2">{tabs.map(tab=>{
 const count=tab.id==="all"?items.length:items.filter(item=>assetCategory(item)===tab.id).length;
 return <button key={tab.id} type="button" aria-pressed={value===tab.id} onClick={()=>onChange(tab.id)} className={"flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs transition hover:border-blue-400 "+(value===tab.id?"border-blue-600 bg-blue-600 text-white shadow-sm":"border-slate-200 bg-slate-50 text-slate-600 hover:bg-blue-50")}><span>{tab.label}</span><span className={"rounded-md px-1.5 py-0.5 text-[10px] "+(value===tab.id?"bg-white/20":"bg-white text-slate-400")}>{count}</span></button>;
 })}</div>;
}

import defaults from "./foundry-defaults.json";
import type {Content,Locale} from "./about-us";
export type Reading={first:string;second:string};
export type Alloy={id:string;name:string;values:Record<string,Reading>};
export type AlloyParameter={id:string;label:string;title:string;description:string;unit:string;axisMinimum:number;axisMaximum:number;ticks:{id:string;value:number}[];rangeNote:string};
export type FoundryAnalytics={
 heading:{title:string;description:string};
 alloyComparison:{label:string;parameterLabel:string;unavailableText:string;referenceNote:string;parameters:AlloyParameter[];alloys:Alloy[];notes:{id:string;title:string;description:string}[]};
 meltingThermalCycle:{label:string;title:string;description:string;duration:string;unit:string;caption:string;furnaceLabel:string;furnaceCapacity:string;note:string};
 sandEcology:{label:string;title:string;percentage:number;caption:string};
 printBreakeven:{label:string;title:string;description:string;formula:string;toolingLabel:string;conventionalLabel:string;printedLabel:string;resultText:string;emptyText:string;noCrossoverText:string};
 metrologyDeviation:{label:string;title:string;description:string;accuracy:string;unit:string;caption:string};
 images:{metrology:string};
};
export const analyticsDefaults=(locale:Locale="en")=>structuredClone(defaults[locale].engineering_analytics) as FoundryAnalytics;
export const analyticsList=(path:(string|{id:string})[])=>{
 const parts=path.map(part=>typeof part==="string"?part:"0").join(".");
 return ["alloyComparison.parameters","alloyComparison.alloys","alloyComparison.notes"].includes(parts)||/^alloyComparison\.parameters\.(0|\d+)\.ticks$/.test(parts);
};
export function normalizeAnalytics(content:Content):Content{
 const result=structuredClone(content) as unknown as FoundryAnalytics;
 const comparison=result.alloyComparison;if(!comparison)return content;
 comparison.alloys=comparison.alloys.map(alloy=>({...alloy,values:Object.fromEntries(comparison.parameters.map(param=>[param.id,alloy.values?.[param.id]??{first:"",second:""}]))}));
 return result as unknown as Content;
}
/** Measurements, scale limits, tick positions and percentages are shared; translated copy is not. */
export function copyAnalyticsNumbers(source:Content,target:Content):Content{
 const master=source as unknown as FoundryAnalytics,result=structuredClone(target) as unknown as FoundryAnalytics;
 if(!master.alloyComparison||!result.alloyComparison)return target;
 for(const param of result.alloyComparison.parameters){const match=master.alloyComparison.parameters.find(item=>item.id===param.id);if(match){param.axisMinimum=match.axisMinimum;param.axisMaximum=match.axisMaximum;param.ticks=structuredClone(match.ticks);}}
 for(const alloy of result.alloyComparison.alloys){const match=master.alloyComparison.alloys.find(item=>item.id===alloy.id);if(match)alloy.values=structuredClone(match.values);}
 result.sandEcology.percentage=master.sandEcology.percentage;
 result.meltingThermalCycle.duration=master.meltingThermalCycle.duration;
 result.meltingThermalCycle.furnaceCapacity=master.meltingThermalCycle.furnaceCapacity;
 result.metrologyDeviation.accuracy=master.metrologyDeviation.accuracy;
 return normalizeAnalytics(result as unknown as Content);
}
export function analyticsNumbers(content:Content){
 const c=content as unknown as FoundryAnalytics;if(!c.alloyComparison)return "";
 return JSON.stringify({parameters:c.alloyComparison.parameters.map(p=>[p.id,p.axisMinimum,p.axisMaximum,p.ticks.map(t=>[t.id,t.value])]),alloys:c.alloyComparison.alloys.map(a=>[a.id,a.values]),percentage:c.sandEcology.percentage,duration:c.meltingThermalCycle.duration,furnaceCapacity:c.meltingThermalCycle.furnaceCapacity,accuracy:c.metrologyDeviation.accuracy});
}
export function newAnalyticsItem(path:string):Content{
 const id=crypto.randomUUID();
 if(path.endsWith(".parameters"))return {id,label:"",title:"",description:"",unit:"",axisMinimum:0,axisMaximum:100,ticks:[{id:crypto.randomUUID(),value:0},{id:crypto.randomUUID(),value:100}],rangeNote:""};
 if(path.endsWith(".alloys"))return {id,name:"",values:{}};
 if(path.endsWith(".notes"))return {id,title:"",description:""};
 return {id,value:0};
}
export function validateAnalytics(input:Content){
 const c=input as unknown as FoundryAnalytics,model=analyticsDefaults();
 const object=(value:unknown)=>value!==null&&typeof value==="object"&&!Array.isArray(value);
 const finite=(n:unknown)=>typeof n==="number"&&Number.isFinite(n)&&Math.abs(n)<=1e9;
 function textShape(value:unknown,expected:unknown,path=""){
  if(expected===undefined){if(value!==undefined)throw Error("Beklenmeyen alan.");return;}
  if(typeof expected==="string"){if(typeof value!=="string"||value.length>16000)throw Error("Analiz metin alanı geçersiz: "+path);return;}
  if(typeof expected==="number"){if(!finite(value))throw Error("Geçerli bir sayısal değer girin: "+path);return;}
  if(!object(value)||!object(expected))throw Error("Analiz alanı geçersiz: "+path);
  const v=value as Record<string,unknown>,e=expected as Record<string,unknown>;if(Object.keys(v).length!==Object.keys(e).length)throw Error("Analiz alanları değiştirilemez: "+path);
  for(const key of Object.keys(e))textShape(v[key],e[key],path+"."+key);
 }
 const keys=Object.keys(model).filter(k=>!["alloyComparison","images"].includes(k));
 if(Object.keys(c).sort().join()!==Object.keys(model).filter(key=>key!=="images").sort().join())throw Error("Analiz bölümünün alanları geçersiz.");
 for(const key of keys)textShape((c as unknown as Content)[key],(model as unknown as Content)[key],key);
 const a=c.alloyComparison;if(!object(a))throw Error("Alaşım karşılaştırması geçersiz.");
 if(Object.keys(a).sort().join()!==Object.keys(model.alloyComparison).sort().join())throw Error("Karşılaştırma alanları değiştirilemez.");
 for(const key of ["label","parameterLabel","unavailableText","referenceNote"] as const)textShape(a[key],"",key);
 function list<T extends {id:string}>(value:T[],max:number){if(!Array.isArray(value)||value.length>max)throw Error("Analiz listesi en fazla "+max+" kayıt içerebilir.");const ids=new Set<string>();for(const item of value){if(!object(item)||typeof item.id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(item.id)||["__proto__","constructor","prototype"].includes(item.id)||ids.has(item.id))throw Error("Analiz kart kimlikleri benzersiz olmalıdır.");ids.add(item.id);}}
 list(a.parameters,20);list(a.alloys,50);list(a.notes,50);
 if(!a.parameters.length)throw Error("En az bir grafik parametresi gereklidir.");
 for(const p of a.parameters){textShape({...p,ticks:undefined},{...model.alloyComparison.parameters[0],ticks:undefined});}
 for(const p of a.parameters){
  if(!p.label.trim()||!p.title.trim())throw Error("Parametre adı ve grafik başlığı boş bırakılamaz.");
  if(!finite(p.axisMinimum)||!finite(p.axisMaximum)||p.axisMaximum<=p.axisMinimum)throw Error(p.label+": eksen üst sınırı alt sınırdan büyük olmalıdır.");
  list(p.ticks,30);for(const tick of p.ticks){textShape(tick,model.alloyComparison.parameters[0].ticks[0]);if(tick.value<p.axisMinimum||tick.value>p.axisMaximum)throw Error(p.label+": eksen işareti belirtilen sınırların içinde olmalıdır.");}
 }
 for(const alloy of a.alloys){
  if(Object.keys(alloy).sort().join()!=="id,name,values"||typeof alloy.name!=="string"||!alloy.name.trim()||alloy.name.length>300||!object(alloy.values))throw Error("Metal sınıfının adı ve parametre değerleri gereklidir.");
  if(Object.keys(alloy.values).sort().join()!==a.parameters.map(p=>p.id).sort().join())throw Error("Metal sınıfının parametre alanları grafikle eşleşmelidir.");
  for(const p of a.parameters){const v=alloy.values[p.id];textShape(v,{first:"",second:""},p.label);const values=[v.first,v.second].filter(n=>n.trim()).map(Number);
   if(values.some(n=>!Number.isFinite(n)||n<p.axisMinimum||n>p.axisMaximum))throw Error(alloy.name+" · "+p.label+": sayılar eksen sınırları içinde olmalıdır.");
   if(values.length===2&&values[1]<values[0])throw Error(alloy.name+" · "+p.label+": ikinci değer ilk değerden küçük olamaz.");
  }
 }
 for(const note of a.notes)textShape(note,model.alloyComparison.notes[0]);
 if(!c.heading.title.trim())throw Error("Analiz başlığı boş bırakılamaz.");
 if(c.sandEcology.percentage<0||c.sandEcology.percentage>100)throw Error("Kum geri kazanım oranı 0–100 arasında olmalıdır.");
 for(const value of [c.meltingThermalCycle.duration,c.metrologyDeviation.accuracy])if(!value.trim()||!Number.isFinite(Number(value))||Number(value)<0)throw Error("Süre ve ölçüm hassasiyeti geçerli bir sayı olmalıdır.");
}

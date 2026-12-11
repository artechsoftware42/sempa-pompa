import {isMedia,type Content,type JsonValue} from "./about-us";
const groups=new Set(["images","videos","photos","maps","files","models"]);
const hidden=new Set(["admin","contentSource"]);
export function extractMedia(content:Content):Content{
 const media:Content={};
 function walk(value:JsonValue,path:string[],key:string){
  if(hidden.has(key))return;
  if(groups.has(key)||(key==="icon"&&value!==null)||(typeof value==="string"&&(isMedia(value)||["src","background","heritageIcon"].includes(key)))){media[path.join(".")]=structuredClone(value);return;}
  if(Array.isArray(value))value.forEach((item,index)=>walk(item,[...path,String(index)],String(index)));
  else if(value&&typeof value==="object")Object.entries(value).forEach(([name,item])=>walk(item,[...path,name],name));
 }
 Object.entries(content).forEach(([key,value])=>walk(value,[key],key));return media;
}
export function withoutMedia(content:Content):Content{
 const result=structuredClone(content);
 for(const path of Object.keys(extractMedia(content))){const keys=path.split(".");let target:JsonValue=result;for(const key of keys.slice(0,-1)){target=(target as Content)[key];if(!target)break;}if(target&&typeof target==="object")delete (target as Content)[keys.at(-1)!];}
 return result;
}
export function applyMedia(content:Content,media:Content):Content{
 const result=withoutMedia(content);
 for(const [path,value] of Object.entries(media)){
  const keys=path.split(".");let target:Content=result;
  for(let i=0;i<keys.length-1;i++){const key=keys[i];if(!target[key]||typeof target[key]!=="object")target[key]=/^\d+$/.test(keys[i+1])?[]:{};target=target[key] as Content;}
  target[keys.at(-1)!]=structuredClone(value);
 }
 return result;
}

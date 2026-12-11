import type {Content,JsonValue} from "./about-us";
export function isFixedEditorItem(field:string,item:JsonValue){return ["regions","standardFilters"].includes(field)&&item!==null&&typeof item==="object"&&!Array.isArray(item)&&item.id==="all";}
export function moveEditorItem<T>(items:T[],from:number,to:number,isFixed:(item:T,index:number)=>boolean=()=>false):T[]{
 const slots=items.map((item,index)=>isFixed(item,index)?-1:index).filter(index=>index>=0),start=slots.indexOf(from),end=slots.indexOf(to);
 if(start<0||end<0||start===end)return items;
 const ordered=slots.map(index=>items[index]),[moving]=ordered.splice(start,1);ordered.splice(end,0,moving);let cursor=0;
 return items.map((item,index)=>isFixed(item,index)?item:ordered[cursor++]);
}
export function moveEditorPath(content:Content,keys:string[],from:number,to:number):Content{
 if(!keys.length||keys.some(key=>["__proto__","prototype","constructor"].includes(key)))return content;
 const result=structuredClone(content);let target:JsonValue=result;
 for(const key of keys.slice(0,-1)){if(!target||typeof target!=="object")return content;target=(target as Content)[key];}
 if(!target||typeof target!=="object")return content;const field=keys.at(-1)!,items=(target as Content)[field];if(!Array.isArray(items))return content;
 (target as Content)[field]=moveEditorItem(items,from,to,item=>isFixedEditorItem(field,item));return result;
}

export type EditorRowKeys={signatures:string[];keys:number[];next:number;signature:string};
export function editorItemSignature(item:JsonValue){return item&&typeof item==="object"&&!Array.isArray(item)&&typeof item.id==="string"?"id:"+item.id:JSON.stringify(item);}
export function reconcileEditorKeys(previous:EditorRowKeys,signatures:string[]):EditorRowKeys{
 const used=new Set<number>(),keys=signatures.map(signature=>{const match=previous.signatures.findIndex((old,index)=>old===signature&&!used.has(index));if(match<0)return -1;used.add(match);return previous.keys[match];});let next=previous.next;
 keys.forEach((key,index)=>{if(key!==-1)return;const source=!used.has(index)&&index<previous.keys.length?index:previous.keys.findIndex((_,i)=>!used.has(i));if(source>=0){used.add(source);keys[index]=previous.keys[source];}else keys[index]=next++;});
 return {signatures,keys,next,signature:JSON.stringify(signatures)};
}

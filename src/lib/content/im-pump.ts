import defaults from "./im-pump-defaults.json";
import {validMediaUrl,type Content,type JsonValue} from "./about-us";
export function validateImPump(section:string,input:unknown):asserts input is Content{
 const model=(defaults.en as unknown as Record<string,Content>)[section];if(!model||!input||typeof input!=="object"||Array.isArray(input)||JSON.stringify(input).length>350000)throw Error("I’m Pump bölüm yapısı geçersiz.");
 function shape(value:JsonValue,expected:JsonValue,path:string){
  if(typeof expected==="string"){if(typeof value!=="string"||value.length>16000)throw Error("Metin alanı geçersiz.");if((path.startsWith("images.")||path.startsWith("videos."))&&(!value||!validMediaUrl(value)))throw Error("Geçerli bir görsel veya video seçin.");return;}
  if(Array.isArray(expected)){const flexible=(section==="international_standards"&&["standardFilters","cards"].includes(path))||path.endsWith("highlights");if(!Array.isArray(value)||value.length>100||(!flexible&&value.length!==expected.length))throw Error("Sabit kartların sayısı değiştirilemez.");const ids=new Set<string>();value.forEach((item,i)=>{shape(item,expected[flexible?0:i],path+"."+i);if(item&&typeof item==="object"&&!Array.isArray(item)&&"id" in item){const id=item.id;if(typeof id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||["constructor","prototype","__proto__"].includes(id)||ids.has(id))throw Error("Kart kimliği benzersiz olmalıdır.");ids.add(id);if(!flexible&&id!==(expected[i] as Content).id)throw Error("Sabit kart kimliği değiştirilemez.");}});return;}
  if(!value||typeof value!=="object"||Array.isArray(value)||!expected||typeof expected!=="object")throw Error("Bölüm alanı geçersiz.");const actual=value as Content,reference=expected as Content;if(Object.keys(actual).sort().join()!==Object.keys(reference).sort().join())throw Error("Sabit alanlar değiştirilemez.");for(const [key,item] of Object.entries(reference))shape(actual[key],item,path?path+"."+key:key);
 }
 shape(input as Content,model,"");
 if(section==="international_standards"){const s=input as Content,filters=s.standardFilters as Content[],cards=s.cards as Content[];if(filters[0]?.id!=="all"||filters.filter(item=>item.id==="all").length!==1)throw Error("Tümü filtresi ilk sırada sabit kalmalıdır.");const ids=new Set(filters.filter(item=>item.id!=="all").map(item=>item.id));for(const card of cards)if(!ids.has(card.filterId))throw Error("Kartı kayıtlı bir standart filtresiyle eşleştirin. Kullanılan filtreyi silmeden önce bağlı kartları değiştirin veya silin.");}
}
/** Automatically balance editable copy, preserving the supplied English line breaks. */
export function imCopyLines(text:string,original:string[]):string[]{
 if(text===original.join(" "))return original;const words=text.trim().split(/\s+/).filter(Boolean);if(!words.length)return [""];const lines:string[]=[];let start=0;
 for(let i=0;i<original.length-1&&start<words.length;i++){const remaining=words.slice(start).join(" ").length,weight=original[i].length/original.slice(i).join(" ").length,target=remaining*weight;let end=start+1;while(end<words.length&&Math.abs(words.slice(start,end+1).join(" ").length-target)<Math.abs(words.slice(start,end).join(" ").length-target))end++;lines.push(words.slice(start,end).join(" "));start=end;}
 if(start<words.length)lines.push(words.slice(start).join(" "));return lines;
}

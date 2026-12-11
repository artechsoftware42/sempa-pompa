import defaults from "./history-defaults.json";
import {validMediaUrl,type Content,type JsonValue} from "./about-us";
export function copyHistoryYears(source:Content,target:Content):Content{
 const result=structuredClone(target),groups=source.groups as Content[]|undefined;if(!groups)return result;
 for(const group of (result.groups as Content[]??[])){const author=groups.find(item=>item.id===group.id);if(!author)continue;for(const card of group.cards as Content[]){const original=(author.cards as Content[]).find(item=>item.id===card.id);if(original)card.year=original.year;}}
 return result;
}
export function historyYears(content:Content){return JSON.stringify((content.groups as Content[]??[]).map(group=>[group.id,(group.cards as Content[]).map(card=>[card.id,card.year])]));}
export function validateHistory(section:string,input:unknown):asserts input is Content{
 const model=(defaults.en as unknown as Record<string,Content>)[section];if(!model||!input||typeof input!=="object"||Array.isArray(input)||JSON.stringify(input).length>350000)throw Error("Tarihçe bölüm yapısı geçersiz.");
 const allIds=new Set<string>();
 function shape(value:JsonValue,expected:JsonValue,path:string){
  if(typeof expected==="string"){if(typeof value!=="string"||value.length>16000)throw Error("Metin alanı geçersiz.");if(path.startsWith("images.")&&(!value||!validMediaUrl(value)))throw Error("Geçerli bir görsel seçin.");return;}
  if(typeof expected==="number"){if(typeof value!=="number"||!Number.isInteger(value)||value<1900||value>2100)throw Error("Yıl 1900 ile 2100 arasında olmalıdır.");return;}
  if(Array.isArray(expected)){const flexible=/^groups\.\d+\.cards$/.test(path);if(!Array.isArray(value)||value.length>100||(!flexible&&value.length!==expected.length))throw Error("Dönüm noktaları sabittir; her döneme en fazla 100 kart eklenebilir.");value.forEach((item,i)=>{shape(item,expected[flexible?0:i],path+"."+i);const id=(item as Content).id;if(typeof id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||["constructor","prototype","__proto__"].includes(id)||allIds.has(id))throw Error("Kart kimliği benzersiz olmalıdır.");allIds.add(id);if(!flexible&&id!==(expected[i] as Content).id)throw Error("Sabit dönüm noktaları değiştirilemez.");});return;}
  if(!value||typeof value!=="object"||Array.isArray(value)||!expected||typeof expected!=="object")throw Error("Bölüm alanı geçersiz.");const actual=value as Content,reference=expected as Content;if(Object.keys(actual).sort().join()!==Object.keys(reference).sort().join())throw Error("Sabit alanlar değiştirilemez.");for(const [key,item] of Object.entries(reference))shape(actual[key],item,path?path+"."+key:key);
 }
 shape(input as Content,model,"");
}

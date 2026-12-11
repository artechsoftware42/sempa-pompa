import defaults from "./sustainability-defaults.json";
import {validMediaUrl,type Content,type JsonValue} from "./about-us";
export function validateSustainability(section:string,input:unknown):asserts input is Content{
 const sample=(defaults.en as unknown as Record<string,Content>)[section];if(!sample||!input||typeof input!=="object"||Array.isArray(input)||JSON.stringify(input).length>350000)throw Error("Sustainability bölüm yapısı geçersiz.");
 function shape(value:JsonValue,model:JsonValue,path:string){
  if(typeof model==="string"){if(typeof value!=="string"||value.length>16000)throw Error("Metin alanı geçersiz.");if((path.startsWith("images.")||path.startsWith("models."))&&(!value||!validMediaUrl(value)))throw Error("Geçerli bir görsel veya sahne seçin.");if(path.startsWith("models.")&&!/\.(glb|mp4|webm|mov)(?:$|[?#])/i.test(value))throw Error("GLB model veya MP4, WebM, MOV video seçin.");return;}
  if(Array.isArray(model)){const flexible=section==="growth"&&path==="statements";if(!Array.isArray(value)||value.length>100||(!flexible&&value.length!==model.length))throw Error("Sabit kartların sayısı değiştirilemez.");value.forEach((item,i)=>{shape(item,model[flexible?0:i],path+"."+i);if(!flexible&&item&&typeof item==="object"&&!Array.isArray(item)&&item.id!==(model[i] as Content).id)throw Error("Sabit kartların kimlikleri ve sıraları değiştirilemez.");});return;}
  if(!value||!model||typeof value!=="object"||typeof model!=="object"||Array.isArray(value)||Object.keys(value).sort().join()!==Object.keys(model).sort().join())throw Error("Sabit alanlar değiştirilemez.");for(const [key,item] of Object.entries(model))shape((value as Content)[key],item,path?path+"."+key:key);
 }
 shape(input as Content,sample,"");if(section==="hero"&&!String(((input as Content).heading as Content).title).trim())throw Error("Başlık boş bırakılamaz.");
}

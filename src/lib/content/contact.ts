import defaults from "./contact-defaults.json";
import type {Locale,Content} from "./about-us";
export type ContactContent=typeof defaults.en;
export type ContactSection=keyof ContactContent;
export type SalesContact=ContactContent["sales_team"]["contacts"][number];
export const CONTACT_DEFAULTS:Record<Locale,ContactContent>=defaults;
export function matchesSalesFilter(contact:SalesContact,filter:string){if(filter==="all"||contact.region===filter)return true;if(filter!=="domestic"&&contact.region==="global")return true;if(filter==="north-africa")return contact.region==="africa";if(filter==="asian-pacific")return contact.region==="asia";return false;}
export function mapCoordinates(value:string){const chunks=value.split(",");if(chunks.some(item=>!item.trim()))return null;const parts=chunks.map(item=>Number(item.trim()));if(parts.length!==2||value.trim()===""||parts.some(item=>!Number.isFinite(item))||Math.abs(parts[0])>90||Math.abs(parts[1])>180)return null;return {latitude:parts[0],longitude:parts[1]};}
export function googleDirections(address:string,coordinates:string){return "https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(coordinates||address.replace(/\n/g," "))+"&travelmode=driving";}

export function syncOfficeMedia(content:Content,otherLocales:Content[]):Content{
 const ids=new Set([content,...otherLocales].flatMap(item=>(item.officeItems as Content[]??[]).map(office=>String(office.id))));
 const maps=content.maps as Content??{},images=content.images as Content??{},photos=images.officeMaps as Content??{};
 const orderedIds=[...Object.keys(maps).filter(id=>ids.has(id)),...[...ids].filter(id=>!(id in maps))];
 return {...content,maps:Object.fromEntries(orderedIds.map(id=>[id,maps[id]??{coordinates:"",mode:"image"}])),images:{...images,officeMaps:Object.fromEntries(orderedIds.map(id=>[id,photos[id]??""]))}};
}
export function salesRegionRows(regions:{id:string}[]){const rows:string[][]=[];let offset=0;for(const count of [3,2,2,3,1]){const row=regions.slice(offset,offset+count).map(region=>region.id);if(row.length)rows.push(row);offset+=count;}for(;offset<regions.length;offset+=3)rows.push(regions.slice(offset,offset+3).map(region=>region.id));return rows;}

import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const pages=["global","foundry"],locales=["en","tr","es","ru"];
const decode=value=>value.replaceAll("&amp;","&").replaceAll("&#x27;","'").replaceAll("&quot;",'"').replaceAll("&lt;","<").replaceAll("&gt;",">").replaceAll("&nbsp;"," ");
for(const page of pages){
 const defaults=JSON.parse(await readFile("src/lib/content/"+page+"-defaults.json","utf8"));
 for(const locale of locales){
  for(const section of Object.keys(defaults.en))for(const key of ["images","videos","files"])assert.deepEqual(defaults[locale][section][key],defaults.en[section][key],"Media must remain shared");
  const response=await fetch("http://localhost:3000/"+page+"?lang="+locale);assert.equal(response.status,200);
  const html=await response.text(),expected=defaults[locale].hero.heading.title;
  if(page==="global"){const heading=html.match(/<h1\b[^>]*aria-label="([^"]*)"/i);assert(heading);assert.equal(decode(heading[1]),expected);}
  else{const heading=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);assert(heading);const text=decode(heading[1].replace(/<[^>]*>/g," ")).replace(/\s+/g," ");assert(text.includes(expected),locale+" Foundry title");}
 }
 console.log("PASS: "+page+" renders EN/TR/ES/RU headings; shared media unchanged.");
}


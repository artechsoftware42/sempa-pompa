const fs=require("fs"),ts=require("typescript"),assert=require("node:assert/strict");
require.extensions[".ts"]=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
const {applySharedList,anchorListPath,seedNewListCopy,synchronizeReferences,reconcileSharedSections,listLayouts}=require("../src/lib/content/shared-lists.ts");
const locales=["tr","en","es","ru"],make=fn=>Object.fromEntries(locales.map(locale=>[locale,fn(locale)]));
const original=make(locale=>({cards:[{id:"a",title:locale+" A"},{id:"b",title:locale+" B"}]}));
const ops=[{section:"cards",locale:"tr",path:["cards"],change:{kind:"insert",index:1,value:{id:"new",title:""}}},{section:"cards",locale:"tr",path:["cards"],change:{kind:"move",from:1,to:0}}];
let draft=original;for(const op of ops)draft=applySharedList("e-mission",draft,op);
draft.es.cards[0].title="Nueva tarjeta";const seeded=seedNewListCopy(original,draft,ops);
for(const locale of locales){assert.equal(seeded[locale].cards[0].id,"new");assert.equal(seeded[locale].cards[0].title,"Nueva tarjeta");assert.equal(seeded[locale].cards[1].title,locale+" A");}
assert.equal(original.en.cards.length,2);
const before=make(locale=>({target:{options:[{id:"p",label:locale+" position"}]},keywords:[locale+" first",locale+" second"]}));
let values=before;
const primitiveOps=[{section:"vacancies",locale:"tr",path:["keywords"],change:{kind:"move",from:0,to:1}},{section:"vacancies",locale:"tr",path:["keywords"],change:{kind:"insert",index:1,value:""}}];
for(const op of primitiveOps)values=applySharedList("career",values,op);
values.tr.keywords[1]="Yeni";const filled=seedNewListCopy(before,values,primitiveOps);
for(const locale of locales)assert.deepEqual(filled[locale].keywords,[locale+" second","Yeni",locale+" first"]);
const nested=make(locale=>({questions:[{id:"q",categoryId:"c",title:locale+" question",answers:[locale+" answer 1",locale+" answer 2"]}]}));
const path=anchorListPath(nested.tr,["questions","0","answers"]);assert.deepEqual(path,["questions",{id:"q"},"answers"]);
const moved=applySharedList("faq",nested,{section:"questions",locale:"tr",path,change:{kind:"move",from:1,to:0}});
for(const locale of locales)assert.equal(moved[locale].questions[0].answers[0],locale+" answer 2");
const regions=make(locale=>({regions:[{id:"all",label:locale+" all"},{id:"one",label:locale+" one"}]}));
for(const change of [{kind:"remove",index:0},{kind:"move",from:1,to:0},{kind:"insert",index:0,value:{id:"two",label:"x"}}])assert.throws(()=>applySharedList("contact",regions,{section:"sales_team",locale:"tr",path:["regions"],change}));
const changed=structuredClone(nested.tr);changed.questions[0].categoryId="next";changed.questions[0].title="New Turkish title";const referenced=synchronizeReferences(nested.tr,changed,nested.en);assert.equal(referenced.questions[0].categoryId,"next");assert.equal(referenced.questions[0].title,"en question");
const divergent=make(locale=>({cards:[{id:"a",title:locale+" A"},{id:"b",title:locale+" B"}]}));divergent.tr.cards.reverse();divergent.tr.cards.push({id:"c",title:"Yeni"});
const repaired=reconcileSharedSections("e-mission","cards",divergent);
for(const locale of locales){assert.deepEqual(repaired[locale].cards.map(item=>item.id),["b","a","c"]);assert.equal(repaired[locale].cards[1].title,locale+" A");assert.deepEqual(listLayouts("e-mission","cards",repaired[locale]),listLayouts("e-mission","cards",repaired.tr));}
console.log("PASS: object/primitive/nested lists synchronize all languages; translations preserved; media-bearing IDs stable; protected slots and non-destructive repair verified.");


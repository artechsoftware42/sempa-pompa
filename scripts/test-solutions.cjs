const assert=require('node:assert/strict');require('./shared-list-test-client.cjs');
const {SOLUTIONS_DEFAULTS,validateSolutionContent,validateSolutionRelations,syncSolutionMedia}=require('../src/lib/content/solutions.ts'),{applySharedList,synchronizeReferences}=require('../src/lib/content/shared-lists.ts');
const locales=['en','tr','es','ru'];
for(const data of Object.values(SOLUTIONS_DEFAULTS)){for(const [section,c] of Object.entries(data))validateSolutionContent(section,c);validateSolutionRelations(data);}
let all=Object.fromEntries(locales.map(l=>[l,structuredClone(SOLUTIONS_DEFAULTS[l].solution_records)]));const before=structuredClone(all);const hotspot={id:'new-point',title:'New point',x:'23.5',y:'72',products:[]};
all=applySharedList('solution-records',all,{section:'solution_records',locale:'en',path:['solutions',{id:'industry'},'hotspots'],change:{kind:'insert',index:0,value:hotspot}});
for(const l of locales){assert.equal(all[l].solutions[0].hotspots[0].id,'new-point');assert.deepEqual(all[l].images.industry.points['new-point'],{});assert.equal(all[l].solutions[0].title,before[l].solutions[0].title);}
all=applySharedList('solution-records',all,{section:'solution_records',locale:'en',path:['solutions',{id:'industry'},'hotspots',{id:'new-point'},'products'],change:{kind:'insert',index:0,value:{id:'new-pump',name:'Pump'}}});
for(const l of locales)assert.equal(all[l].images.industry.points['new-point']['new-pump'],'');
const changed=structuredClone(all.en);changed.solutions[0].hotspots[0].x='42.7';assert.equal(synchronizeReferences(all.en,changed,all.tr).solutions[0].hotspots[0].x,'42.7');
all=applySharedList('solution-records',all,{section:'solution_records',locale:'en',path:['solutions'],change:{kind:'move',from:0,to:2}});for(const l of locales){assert.equal(all[l].solutions[2].id,'industry');validateSolutionContent('solution_records',all[l]);}
const invalid=structuredClone(SOLUTIONS_DEFAULTS.en);invalid.solution_categories.categories.shift();assert.throws(()=>validateSolutionRelations(invalid),/kategori/);
const fifth=structuredClone(SOLUTIONS_DEFAULTS.en);fifth.solution_records.solutions.push({...structuredClone(fifth.solution_records.solutions[0]),id:'fifth',slug:'fifth'});assert.throws(()=>validateSolutionRelations(fifth),/dört/);
const coords=structuredClone(SOLUTIONS_DEFAULTS.en.solution_records);coords.solutions[0].hotspots[0].x='101';assert.throws(()=>validateSolutionContent('solution_records',coords),/0–100/);
all=applySharedList('solution-records',all,{section:'solution_records',locale:'en',path:['solutions',{id:'industry'},'hotspots'],change:{kind:'remove',index:0}});for(const l of locales)assert(!('new-point' in all[l].images.industry.points));
console.log('PASS: four-locale defaults, nested add/remove/reorder, stable translated records, shared media and coordinates, per-map positions, category use and four-solution limit.');

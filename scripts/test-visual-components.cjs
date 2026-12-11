const assert=require('node:assert/strict');require('./shared-list-test-client.cjs');const {VISUAL_DEFAULTS,validateVisualContent,syncMapMedia}=require('../src/lib/content/visual-components.ts'),{applySharedList,synchronizeReferences}=require('../src/lib/content/shared-lists.ts');
for(const [locale,c] of Object.entries(VISUAL_DEFAULTS)){validateVisualContent('solutions_map',c.solutions_map);validateVisualContent('robot_hand',c.robot_hand);assert.deepEqual(c.solutions_map.entries.map(e=>e.points.length),[7,4,9,5]);}
let all=Object.fromEntries(Object.entries(VISUAL_DEFAULTS).map(([locale,c])=>[locale,structuredClone(c.solutions_map)]));const before=structuredClone(all);const apply=(path,change)=>{all=applySharedList('solutions-map',all,{section:'solutions_map',locale:'tr',path,change});for(const c of Object.values(all))validateVisualContent('solutions_map',c);};
apply(['entries'],{kind:'insert',index:4,value:{id:'new-map',applicationId:'',label:'New map',points:[]}});
apply(['entries',{id:'new-map'},'points'],{kind:'insert',index:0,value:{id:'new-point',label:'New point',x:'250',y:'150',products:[]}});
apply(['entries',{id:'new-map'},'points',{id:'new-point'},'products'],{kind:'insert',index:0,value:{id:'new-pump',label:'New pump'}});
for(const c of Object.values(all))assert.equal(c.images['new-map'].points['new-point']['new-pump'],'/pump-series/02.webp');
apply(['entries'],{kind:'move',from:4,to:0});for(const c of Object.values(all))assert.equal(c.entries[0].id,'new-map');
let edited=structuredClone(all.tr);edited.entries[1].points[0].x='300';const synced=synchronizeReferences(all.tr,edited,all.en);assert.equal(synced.entries[1].points[0].x,'300');assert.equal(synced.entries[2].points[0].x,all.en.entries[2].points[0].x);
apply(['entries'],{kind:'remove',index:0});assert.deepEqual(all,before);
const bad=structuredClone(before.en);bad.entries[0].points[0].x='700';assert.throws(()=>validateVisualContent('solutions_map',bad));bad.entries[0].points[0].x='85';bad.images.water.points['point-1']['pump-1']='javascript:alert(1)';assert.throws(()=>validateVisualContent('solutions_map',bad));
const changed=structuredClone(before.en);changed.entries[0].points.reverse();const normalized=syncMapMedia(changed);assert.equal(normalized.images.water.points['point-1']['pump-1'],before.en.images.water.points['point-1']['pump-1']);
console.log('PASS: Notion defaults, 7/4/9/5 original positions, nested shared insert/reorder/remove in all four languages, independent coordinates and stable-ID media, invalid media and coordinate guards.');

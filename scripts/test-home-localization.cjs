const assert=require('node:assert/strict');require('./shared-list-test-client.cjs');const {HOME_DEFAULTS,HOME_SECTIONS,homeTextLimit,validateHomeContent}=require('../src/lib/content/home.ts');
for(const locale of ['en','tr','es','ru'])for(const section of HOME_SECTIONS)validateHomeContent(section.key,HOME_DEFAULTS[locale][section.key]);
for(const locale of ['tr','es','ru'])for(const section of HOME_SECTIONS.filter(s=>Object.keys(HOME_DEFAULTS.en[s.key]).length)){
 const en=HOME_DEFAULTS.en[section.key],localized=HOME_DEFAULTS[locale][section.key];assert.notDeepEqual(localized,en,locale+' '+section.key+' must be translated');assert.deepEqual(localized.images,en.images);assert.deepEqual(localized.videos,en.videos);
}
for(const [section,path] of [['home_hero',['title']],['home_hero',['words','0','text']],['home_hero',['buttons','0','text']],['home_factory',['cards','0','value']],['home_capabilities',['cards','0','tags','0','text']]]){
 const content=structuredClone(HOME_DEFAULTS.en[section]);let parent=content;for(const key of path.slice(0,-1))parent=parent[key];const limit=homeTextLimit(section,path);assert(limit);parent[path.at(-1)]='x'.repeat(limit+1);assert.throws(()=>validateHomeContent(section,content),/karakter/);parent[path.at(-1)]='x'.repeat(limit);validateHomeContent(section,content);
}
const flowing=structuredClone(HOME_DEFAULTS.en.home_factory);flowing.cards[0].description='Uzun açıklama '.repeat(100);validateHomeContent('home_factory',flowing);assert.equal(homeTextLimit('home_factory',['cards','0','description']),undefined);
console.log('PASS: four valid localized Home trees; translated text differs in every section; media unchanged; exact short-label boundaries enforced; flowing descriptions stay editable.');

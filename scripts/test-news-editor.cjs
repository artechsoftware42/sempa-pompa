const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),ts=require('typescript'),{DatabaseSync}=require('node:sqlite');require('./shared-list-test-client.cjs');
const {NEWS_DEFAULTS,validateNewsContent}=require('../src/lib/content/news.ts');
(async()=>{
const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE news_content(section TEXT,locale TEXT,content TEXT,PRIMARY KEY(section,locale));CREATE TABLE news_media(section TEXT PRIMARY KEY,content TEXT);');
const originals={};for(const locale of ['en','tr','es','ru']){const c=structuredClone(NEWS_DEFAULTS[locale].news_articles);c.articles.forEach((a,i)=>a.album.updateLabel='Legacy '+locale+i);originals[locale]=c;db.prepare('INSERT INTO news_content VALUES(?,?,?)').run('news_articles',locale,JSON.stringify(c));}
const source=ts.transpileModule(fs.readFileSync('src/lib/server/news-schema.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const module={exports:{}};vm.runInNewContext(source,{module,exports:module.exports,require:name=>name==='server-only'?{}:name==='./about-store'?{d1:async({batch})=>batch.map(({sql,params=[]})=>db.prepare(sql).run(...params))}:name.includes('about-us')?{LOCALES:['en','tr','es','ru']}:{NEWS_DEFAULTS}});
await module.exports.ensureNewsGeneral();await module.exports.ensureNewsGeneral();
for(const locale of ['en','tr','es','ru']){const updated=JSON.parse(db.prepare('SELECT content FROM news_content WHERE section=? AND locale=?').get('news_articles',locale).content),expected=structuredClone(originals[locale]);expected.articles.forEach(a=>delete a.album.updateLabel);assert.deepEqual(updated,expected);assert.equal(JSON.parse(db.prepare('SELECT content FROM news_content WHERE section=? AND locale=?').get('news_general',locale).content).updateLabel,'Legacy '+locale+'0');for(const [section,value] of Object.entries(NEWS_DEFAULTS[locale]))validateNewsContent(section,value);}
console.log('PASS: migration preserves dates, articles, order and assets; moves translated label; all four locale defaults validate.');
})().catch(e=>{console.error(e);process.exitCode=1;});

const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict');
require.extensions['.ts']=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,file);
const {BLOG_DEFAULTS,orderedBlogs,relatedBlogs,blogExcerpt,newBlogItem}=require('../src/lib/content/blog.ts');
const {applySharedList,anchorListPath}=require('../src/lib/content/shared-lists.ts');
const locales=['en','tr','es','ru'];let articles=Object.fromEntries(locales.map(locale=>[locale,structuredClone(BLOG_DEFAULTS[locale].blog_articles)]));
const first=articles.en.articles[0],copy={...structuredClone(first),id:'newer-blog',slug:'newer-blog',createdAt:'2099-01-01T00:00:00Z',title:'Newer'};
articles=applySharedList('blog-records',articles,{section:'blog_articles',locale:'en',path:['articles'],change:{kind:'insert',index:articles.en.articles.length,value:copy}});
for(const locale of locales){const list=articles[locale].articles;assert.equal(orderedBlogs(list)[0].id,first.id);assert.equal(orderedBlogs(list).at(-1).id,copy.id);}
articles=applySharedList('blog-records',articles,{section:'blog_articles',locale:'en',path:['articles'],change:{kind:'move',from:articles.en.articles.length-1,to:0}});
for(const locale of locales)assert.equal(orderedBlogs(articles[locale].articles)[0].id,copy.id);
const path=anchorListPath(articles.en,['articles','0','sections']),newSection=newBlogItem('blog_articles.en.articles.0.sections',[]);
newSection.title='New section';newSection.blocks[0].text='New paragraph';articles=applySharedList('blog-records',articles,{section:'blog_articles',locale:'en',path,change:{kind:'insert',index:0,value:newSection}});
for(const locale of locales){assert.equal(articles[locale].articles[0].sections[0].id,newSection.id);assert.equal(blogExcerpt(articles[locale].articles[0]),'New paragraph');assert(Array.isArray(articles[locale].images[copy.id].sections[newSection.id]));}
articles=applySharedList('blog-records',articles,{section:'blog_articles',locale:'en',path,change:{kind:'move',from:0,to:1}});
for(const locale of locales)assert.equal(articles[locale].articles[0].sections[1].id,newSection.id);
articles=applySharedList('blog-records',articles,{section:'blog_articles',locale:'en',path,change:{kind:'remove',index:1}});
for(const locale of locales){assert(!articles[locale].articles[0].sections.some(s=>s.id===newSection.id));assert(!Object.hasOwn(articles[locale].images[copy.id].sections,newSection.id));}
let categories=Object.fromEntries(locales.map(locale=>[locale,structuredClone(BLOG_DEFAULTS[locale].blog_categories)]));categories=applySharedList('blog-categories',categories,{section:'blog_categories',locale:'tr',path:['categories'],change:{kind:'move',from:3,to:0}});for(const locale of locales)assert.equal(categories[locale].categories[0].id,'technical-guide');
assert.equal(relatedBlogs(articles.en.articles,articles.en.articles[1])[0].id,copy.id);
console.log('PASS: manual blog order overrides timestamps, shared article/category/section ordering across four languages, section add/remove and media synchronization, related order and excerpt source. No database changes.');

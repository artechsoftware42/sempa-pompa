import 'server-only';
import {d1} from './about-store';
import {LOCALES} from '@/lib/content/about-us';
import {NEWS_DEFAULTS} from '@/lib/content/news';
let ready:Promise<unknown>|undefined;
/** Move only the translated label; article dates and all other fields remain intact. */
export async function ensureNewsGeneral(){if(!ready)ready=d1({batch:[
 ...LOCALES.map(locale=>({sql:`INSERT OR IGNORE INTO news_content(section,locale,content) VALUES('news_general',?,json_object('updateLabel',COALESCE(NULLIF((SELECT json_extract(content,'$.articles[0].album.updateLabel') FROM news_content WHERE section='news_articles' AND locale=?),''),?)))`,params:[locale,locale,NEWS_DEFAULTS[locale].news_general.updateLabel]})),
 {sql:"INSERT OR IGNORE INTO news_media(section,content) VALUES('news_general','{}')"},
 {sql:`UPDATE news_content SET content=json_set(content,'$.articles',json((SELECT json_group_array(json(json_remove(value,'$.album.updateLabel'))) FROM json_each(news_content.content,'$.articles')))) WHERE section='news_articles' AND EXISTS(SELECT 1 FROM json_each(news_content.content,'$.articles') WHERE json_type(value,'$.album.updateLabel') IS NOT NULL)`}
 ]}).catch(error=>{ready=undefined;throw error;});await ready;}

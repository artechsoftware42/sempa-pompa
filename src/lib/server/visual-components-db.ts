import 'server-only';
import {d1} from './about-store';
import {LOCALES,type Content} from '@/lib/content/about-us';
import {VISUAL_DEFAULTS,visualSection,type VisualMode} from '@/lib/content/visual-components';
import {extractMedia,withoutMedia} from '@/lib/content/shared-media';
const pending:Partial<Record<VisualMode,Promise<unknown>>>={};
export async function ensureVisualComponent(page:VisualMode){
 if(!pending[page])pending[page]=(async()=>{const prefix=page==='solutions-map'?'solutions_map':'robot_hand',section=visualSection(page);await d1({batch:[{sql:`CREATE TABLE IF NOT EXISTS ${prefix}_content(section TEXT NOT NULL,locale TEXT NOT NULL,content TEXT NOT NULL CHECK(json_valid(content)),PRIMARY KEY(section,locale))`},{sql:`CREATE TABLE IF NOT EXISTS ${prefix}_media(section TEXT PRIMARY KEY,content TEXT NOT NULL CHECK(json_valid(content)))`}]});await d1({batch:[{sql:`INSERT OR IGNORE INTO ${prefix}_media(section,content) VALUES(?,?)`,params:[section,JSON.stringify(extractMedia(VISUAL_DEFAULTS.en[section] as unknown as Content))]},...LOCALES.map(locale=>({sql:`INSERT OR IGNORE INTO ${prefix}_content(section,locale,content) VALUES(?,?,?)`,params:[section,locale,JSON.stringify(withoutMedia(VISUAL_DEFAULTS[locale][section] as unknown as Content))]}))]});
 if(page==='solutions-map')await d1({batch:LOCALES.map(locale=>({sql:"UPDATE solutions_map_content SET content=json_set(content,'$.heading',json(?)) WHERE section=? AND locale=? AND json_type(content,'$.heading') IS NULL",params:[JSON.stringify(VISUAL_DEFAULTS[locale].solutions_map.heading),section,locale]}))});
 })().catch(error=>{delete pending[page];throw error;});await pending[page];
}

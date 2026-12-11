import {requireAdmin} from '@/lib/server/admin-auth';
import {readDigitalPage} from '@/lib/server/digital-page-store';
import AdminPanel from '@/features/admin/AdminPanel';
import type {ContentRecord} from '@/lib/content/about-us';
export const dynamic='force-dynamic';
export default async function Page(){await requireAdmin();let records:ContentRecord[]=[],error='';try{records=(await readDigitalPage('site-chrome')).filter(row=>row.section==='chrome_newsletter');}catch{error='Newsletter içerikleri yüklenemedi.';}return <AdminPanel initialRecords={records} initialError={error} mode="site-chrome" chromeScope="newsletter" initialTab="newsletter-content"/>;}

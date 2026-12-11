import {LOCALES} from '@/lib/content/about-us';
import type {ProductApplication} from '@/lib/content/products';
import {requireAdmin} from "@/lib/server/admin-auth";
import {readDigitalPage} from "@/lib/server/digital-page-store";
import AdminPanel from "@/features/admin/AdminPanel";
import type {ContentRecord} from "@/lib/content/about-us";
export const dynamic="force-dynamic";
export default async function Editor(){await requireAdmin();let records:ContentRecord[]=[],error="";try{records=await readDigitalPage("solutions-map");}catch{error="İçerikler yüklenemedi.";}const applicationRecords=await readDigitalPage("product-applications").catch(()=>[]);const applications=Object.fromEntries(LOCALES.map(locale=>[locale,applicationRecords.find(r=>r.locale===locale&&r.section==="product_applications")?.content.applications as ProductApplication[]??[]]));return <AdminPanel key="solutions-map" initialRecords={records} initialError={error} mode="solutions-map" initialApplications={applications}/>;}

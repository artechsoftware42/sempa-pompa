import {requireAdmin} from "@/lib/server/admin-auth";
import {readDigitalPage} from "@/lib/server/digital-page-store";
import AdminPanel from "@/features/admin/AdminPanel";
import type {ContentRecord} from "@/lib/content/about-us";
export const dynamic="force-dynamic";
export default async function Editor(){await requireAdmin();let records:ContentRecord[]=[],error="";try{records=await readDigitalPage("solution-categories");}catch{error="İçerikler yüklenemedi.";}return <AdminPanel key="solution-categories" initialRecords={records} initialError={error} mode="solution-categories"/>;}

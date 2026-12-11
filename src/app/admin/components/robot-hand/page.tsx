import {requireAdmin} from "@/lib/server/admin-auth";
import {readDigitalPage} from "@/lib/server/digital-page-store";
import AdminPanel from "@/features/admin/AdminPanel";
import type {ContentRecord} from "@/lib/content/about-us";
export const dynamic="force-dynamic";
export default async function Editor(){await requireAdmin();let records:ContentRecord[]=[],error="";try{records=await readDigitalPage("robot-hand");}catch{error="İçerikler yüklenemedi.";}return <AdminPanel key="robot-hand" initialRecords={records} initialError={error} mode="robot-hand"/>;}

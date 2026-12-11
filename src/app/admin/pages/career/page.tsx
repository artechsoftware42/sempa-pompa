import {requireAdmin} from "@/lib/server/admin-auth";
import {readCareer} from "@/lib/server/career-store";
import type {ContentRecord} from "@/lib/content/about-us";
import AdminPanel from "@/features/admin/AdminPanel";
export const dynamic="force-dynamic";
export default async function CareerEditor(){await requireAdmin();let records:ContentRecord[]=[],error="";try{records=await readCareer();}catch{error="Career verileri yüklenemedi.";}return <AdminPanel key="career" initialRecords={records} initialError={error} mode="career"/>;}

import {requireAdmin} from "@/lib/server/admin-auth";
import {readSempaGlobal} from "@/lib/server/sempa-global-store";
import AdminPanel from "@/features/admin/AdminPanel";
import type {ContentRecord} from "@/lib/content/about-us";
export const dynamic="force-dynamic";
export default async function SempaGlobalEditor(){await requireAdmin();let records:ContentRecord[]=[],error="";try{records=await readSempaGlobal();}catch{error="Sempa Global verileri yüklenemedi.";}return <AdminPanel key="sempa-global" initialRecords={records} initialError={error} mode="sempa-global"/>;}

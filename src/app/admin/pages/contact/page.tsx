import {requireAdmin} from "@/lib/server/admin-auth";
import {readContact} from "@/lib/server/contact-store";
import AdminPanel from "@/features/admin/AdminPanel";
import type {ContentRecord} from "@/lib/content/about-us";
export const dynamic="force-dynamic";
export default async function ContactEditor(){await requireAdmin();let records:ContentRecord[]=[],error="";try{records=await readContact();}catch{error="Contact verileri yüklenemedi.";}return <AdminPanel key="contact" initialRecords={records} initialError={error} mode="contact"/>;}

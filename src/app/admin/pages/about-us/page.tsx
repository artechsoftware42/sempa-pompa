import { requireAdmin } from "@/lib/server/admin-auth";
import { readAbout } from "@/lib/server/about-store";
import type {ContentRecord} from "@/lib/content/about-us";
import AdminPanel from "@/features/admin/AdminPanel";
export const dynamic="force-dynamic";
export default async function AdminAboutPage() {
 await requireAdmin();
 let records:ContentRecord[]=[],error="";
 try {records=await readAbout();}
 catch {error="D1 bağlantısı kurulamadı. Bağlantı ayarlarını kontrol edip sayfayı yenileyin.";}
 return <AdminPanel key="about-us" initialRecords={records} initialError={error}/>;
}

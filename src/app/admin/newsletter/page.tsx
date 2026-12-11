import {requireAdmin} from '@/lib/server/admin-auth';
import AdminPanel from '@/features/admin/AdminPanel';
export const dynamic='force-dynamic';
export default async function Page(){await requireAdmin();return <AdminPanel initialRecords={[]} initialTab="newsletter"/>;}

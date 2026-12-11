import { requireAdmin } from "@/lib/server/admin-auth";
import { redirect } from "next/navigation";
export default async function AdminPage() { await requireAdmin(); redirect("/admin/pages/about-us"); }

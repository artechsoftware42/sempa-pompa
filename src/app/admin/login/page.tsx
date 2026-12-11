import { isAdmin } from "@/lib/server/admin-auth";
import { redirect } from "next/navigation";
import LoginForm from "@/features/admin/LoginForm";
export default async function LoginPage() { if (await isAdmin()) redirect("/admin"); return <LoginForm/>; }

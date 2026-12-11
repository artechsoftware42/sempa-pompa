import "./admin.css";
import type { Metadata } from "next";
export const metadata:Metadata={title:"SEMPA • İçerik Yönetimi",robots:{index:false,follow:false}};
export default function AdminLayout({children}:{children:React.ReactNode}) { return <div data-admin-ui className="min-h-dvh bg-[#edf4fc] text-[#27272a] [font-family:var(--font-sf-pro),sans-serif]">{children}</div>; }

"use client";
import { usePathname } from "next/navigation";
import { useSitePathname } from "@/components/routing/RoutingProvider";
import Header from "./Header/Header";
import Footer from "./Footer/Footer";
import StartupScreen from "./StartupScreen";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
export default function SiteChrome({children}:{children:React.ReactNode}) {
  const path=usePathname();
  const isHome = useSitePathname() === "/";
  if (path==="/admin" || path?.startsWith("/admin/")) return children;
  return <>{isHome && <StartupScreen/>}<SmoothScrollProvider><Header/>{children}<Footer/></SmoothScrollProvider></>;
}

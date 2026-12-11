"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSitePathname } from "@/components/routing/RoutingProvider";
import Header from "./Header/Header";
import { HeaderBreadcrumb } from "./SiteBreadcrumb";
import Footer from "./Footer/Footer";
import StartupScreen from "./StartupScreen";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
export default function SiteChrome({children}:{children:React.ReactNode}) {
  const path=usePathname();
  const isHome = useSitePathname() === "/";
  const [restoredVisits, setRestoredVisits] = useState(0);
  useEffect(() => {
    if (!isHome) return;
    const replayOnRestore = (event: PageTransitionEvent) => {
      if (event.persisted) setRestoredVisits((visits) => visits + 1);
    };
    window.addEventListener("pageshow", replayOnRestore);
    return () => window.removeEventListener("pageshow", replayOnRestore);
  }, [isHome]);

  if (path === "/admin" || path?.startsWith("/admin/")) return children;
  return (
    <>
      {isHome && <StartupScreen key={path + ":" + restoredVisits} />}
      <SmoothScrollProvider>
        <Header />
        <HeaderBreadcrumb />
        {children}
        <Footer />
      </SmoothScrollProvider>
    </>
  );
}

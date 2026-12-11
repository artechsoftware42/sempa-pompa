import "@/styles/page-content-safety.css";
import {SCROLL_RESET_BOOT,STARTUP_SESSION_BOOT} from "@/lib/startup-status";
import {readVisualComponents} from '@/lib/server/visual-components-store';
import {VisualComponentsProvider} from '@/components/VisualComponentsData';
import {readRelatedProductImages} from '@/lib/server/related-products-store';
import {RelatedProductsProvider} from '@/components/related-products/RelatedProductsData';
import {readSiteChrome} from '@/lib/server/site-chrome-store';
import {ChromeContentProvider} from '@/components/layout/ChromeContent';
import {headers,cookies} from "next/headers";
import {readRouting} from "@/lib/server/routing-store";
import {RoutingProvider} from "@/components/routing/RoutingProvider";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import PageTransitionProvider from "@/components/providers/PageTransitionProvider";

import { landingMetadata, serializeSchema } from "@/lib/server/seo";
import { seoOrigin } from "@/lib/server/seo-site";
import localFont from "next/font/local";

import SiteChrome from "@/components/layout/SiteChrome";

import "./globals.css";
import "lenis/dist/lenis.css";

const sfPro = localFont({
  src: "../assets/fonts/SF-Pro.ttf",

  variable: "--font-sf-pro",

  weight: "1 1000",

  style: "normal",

  display: "swap",

  fallback: [
    "-apple-system",
    "BlinkMacSystemFont",
    "Segoe UI",
    "Arial",
    "sans-serif",
  ],
});

export const generateMetadata = landingMetadata;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const h=await headers();
  const [config,chrome,relatedImages,visualComponents]=await Promise.all([readRouting(),readSiteChrome(),readRelatedProductImages(),readVisualComponents()]);
  const locale=resolveSiteLocale(h.get("x-sempa-locale"),(await cookies()).get(LANGUAGE_COOKIE)?.value),publicPath=h.get("x-sempa-public-path")??"/";
  const origin=(h.get("x-forwarded-proto")??"http")+"://"+(h.get("host")??"localhost:3000");
  const canonicalOrigin = seoOrigin();
  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={sfPro.variable}>
        <script dangerouslySetInnerHTML={{__html:SCROLL_RESET_BOOT+STARTUP_SESSION_BOOT}} />
        {canonicalOrigin && h.get("x-sempa-page") === "home" && (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeSchema({
            "@context": "https://schema.org", "@graph": [
              { "@type": "Organization", "@id": canonicalOrigin + "/#organization", name: "SEMPA", url: canonicalOrigin, logo: canonicalOrigin + "/header/sempa-blue.png" },
              { "@type": "WebSite", "@id": canonicalOrigin + "/#website", name: "SEMPA", url: canonicalOrigin, publisher: { "@id": canonicalOrigin + "/#organization" } },
            ],
          }) }} />
        )}
        <PageTransitionProvider>
          <RoutingProvider config={config} initialPath={publicPath} initialLocale={locale} origin={origin}>
            <ChromeContentProvider content={chrome}>
              <RelatedProductsProvider images={relatedImages}>
                <VisualComponentsProvider content={visualComponents}>
                  <SiteChrome>{children}</SiteChrome>
                </VisualComponentsProvider>
              </RelatedProductsProvider>
            </ChromeContentProvider>
          </RoutingProvider>
        </PageTransitionProvider>
      </body>
    </html>
  );
}

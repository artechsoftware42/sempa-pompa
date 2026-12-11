import {cookies} from "next/headers";
import {LANGUAGE_COOKIE,resolveSiteLocale} from "@/lib/site-language";
import {CONTACT_DEFAULTS,type ContactContent} from "@/lib/content/contact";
import {readContact} from "@/lib/server/contact-store";
import {ContactDataProvider} from "@/features/contact/ContactData";
import ContactPage from "@/features/contact/ContactPage";


export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{lang?:string|string[]}>}){const {lang}=await searchParams;const locale=resolveSiteLocale(lang,(await cookies()).get(LANGUAGE_COOKIE)?.value);let content=CONTACT_DEFAULTS[locale];try{const rows=await readContact(locale);if(rows.length===5)content=Object.fromEntries(rows.map(row=>[row.section,row.content])) as ContactContent;}catch{console.error("Contact content unavailable; using defaults.");}return <ContactDataProvider value={content} locale={locale} siteKey={process.env.TURNSTILE_SITE_KEY??""}><ContactPage/></ContactDataProvider>;}

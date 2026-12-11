import "server-only";
import {cache} from "react";
import {EVENTS_DEFAULTS,type EventsContent} from "@/lib/content/events";
import type {Locale} from "@/lib/content/about-us";
import {readDigitalPage} from "./digital-page-store";
export const readEventsContent=cache(async(locale:Locale):Promise<EventsContent>=>{try{const rows=await readDigitalPage("event-records",locale);const row=rows.find(item=>item.section==="upcoming_events");if(row)return {upcoming_events:row.content as EventsContent["upcoming_events"]};throw Error("Missing events");}catch{console.error("Events unavailable; using defaults.");return EVENTS_DEFAULTS[locale];}});

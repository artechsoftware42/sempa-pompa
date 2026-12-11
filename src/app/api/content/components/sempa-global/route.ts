import {NextResponse} from "next/server";
import {readSempaGlobal} from "@/lib/server/sempa-global-store";
export async function GET(){try{const records=await readSempaGlobal();return NextResponse.json({content:Object.fromEntries(records.map(row=>[row.locale,row.content]))},{headers:{"Cache-Control":"no-store"}});}catch{return NextResponse.json({error:"İçerik alınamadı."},{status:502});}}

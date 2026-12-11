import {NextResponse} from "next/server";
import {isAdmin} from "@/lib/server/admin-auth";
import {canonicalMediaSource,mediaUsages} from "@/lib/server/media-usage";
export async function GET(request:Request){
 if(!await isAdmin())return NextResponse.json({error:"Oturum gerekli."},{status:401});
 const src=canonicalMediaSource(new URL(request.url).searchParams.get("src")??"");
 if(!src.startsWith("/api/media/"))return NextResponse.json({error:"Bu dosya projeye aittir; kütüphaneden silinemez."},{status:400});
 try{return NextResponse.json({usages:await mediaUsages(src)},{headers:{"Cache-Control":"no-store"}});}catch{return NextResponse.json({error:"Dosyanın kullanıldığı alanlar kontrol edilemedi. Silme işlemi kapatıldı; tekrar deneyin."},{status:502});}
}

import { NextResponse } from "next/server";
import { sameOrigin, loginAllowed, credentialsMatch, recordAttempt, createSession, cookieOptions, SESSION_COOKIE } from "@/lib/server/admin-auth";
export async function POST(request:Request) {
 if (!sameOrigin(request)) return NextResponse.json({error:"İstek doğrulanamadı."},{status:403});
 if (!loginAllowed()) return NextResponse.json({error:"Çok fazla deneme. Beş dakika sonra tekrar deneyin."},{status:429});
 try {
  const {username,password}=await request.json();
  const success=typeof username==="string" && typeof password==="string" && username.length<100 && password.length<200 && credentialsMatch(username,password);
  recordAttempt(success);
  if (!success) return NextResponse.json({error:"Kullanıcı adı veya şifre hatalı."},{status:401});
  const response=NextResponse.json({ok:true});
  response.cookies.set(SESSION_COOKIE,createSession(),cookieOptions);
  response.headers.set("Cache-Control","no-store");
  return response;
 } catch { return NextResponse.json({error:"Giriş tamamlanamadı."},{status:400}); }
}

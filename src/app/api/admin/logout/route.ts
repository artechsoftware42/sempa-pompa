import { NextResponse } from "next/server";
import { sameOrigin, SESSION_COOKIE, cookieOptions } from "@/lib/server/admin-auth";
export async function POST(request:Request) {
 if (!sameOrigin(request)) return NextResponse.json({error:"İstek doğrulanamadı."},{status:403});
 const response=NextResponse.json({ok:true});response.cookies.set(SESSION_COOKIE,"",{...cookieOptions,maxAge:0});return response;
}

import {NextResponse} from 'next/server';
import {isAdmin,sameOrigin} from '@/lib/server/admin-auth';
import {validApplicationId} from '@/lib/server/career-applications';
import {contactMailStatus,deliverContactMail} from '@/lib/server/contact-mail';
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}){
 if(!await isAdmin())return NextResponse.json({error:'Oturum gerekli.'},{status:401});
 if(!sameOrigin(request))return NextResponse.json({error:'İstek doğrulanamadı.'},{status:403});
 const {id}=await params;if(!validApplicationId(id))return NextResponse.json({error:'Mesaj bulunamadı.'},{status:404});
 try{const current=await contactMailStatus(id);if(!current)return NextResponse.json({error:'Bu kayıt için e-posta bildirimi bulunmuyor.'},{status:404});if(!['pending','failed'].includes(current.status))return NextResponse.json({error:current.status==='sent'?'Bu bildirim daha önce gönderildi.':'Gönderimin durumu kesinleşmedi. Yeniden göndermeden önce Cloudflare Email Sending kayıtlarını kontrol edin.'},{status:409});const state=await deliverContactMail(id,{retry:true});return state==='sent'?NextResponse.json({ok:true}):NextResponse.json({error:'Bildirim gönderilemedi. Gönderen domainini, token yetkisini ve doğrulanmış alıcı adresini kontrol edin.'},{status:502});}catch{return NextResponse.json({error:'Bildirim şu anda gönderilemiyor.'},{status:503});}
}

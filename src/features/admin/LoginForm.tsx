"use client";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LuArrowUpRight,LuLockKeyhole,LuEye,LuEyeOff } from "react-icons/lu";
export default function LoginForm() {
 const router=useRouter(),[error,setError]=useState(""),[pending,setPending]=useState(false),[visible,setVisible]=useState(false);
 async function submit(event:React.FormEvent<HTMLFormElement>) {
  event.preventDefault();setPending(true);setError("");
  const form=new FormData(event.currentTarget);
  try {
   const response=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:form.get("username"),password:form.get("password")})});
   const data=await response.json();if(!response.ok)throw new Error(data.error);
   router.replace("/admin/pages/about-us");router.refresh();
  }catch(e){setError(e instanceof Error?e.message:"Bağlantı kurulamadı.");}finally{setPending(false);}
 }
 return <main className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
  <section className="relative isolate hidden overflow-hidden bg-[#073357] p-14 text-white lg:flex lg:flex-col lg:justify-between">
   <Image src="/about-us/HAKKIMIZDA%20HERO.png" alt="" fill priority className="-z-20 object-cover"/>
   <div className="absolute inset-0 -z-10 bg-linear-to-br from-[#003a69]/95 via-[#004a80]/85 to-[#002347]/95"/>
   <Image src="/header/sempa-white.png" alt="SEMPA" width={180} height={48} className="h-auto w-44"/>
   <div className="max-w-xl py-20"><span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs tracking-widest">İÇERİK YÖNETİM MERKEZİ</span><h1 className="mt-8 text-5xl font-medium leading-[1.07] tracking-tight xl:text-6xl">Mühendisliğin<br/>arkasındaki<br/><span className="text-sky-200">hikâyeyi yönetin.</span></h1><p className="mt-6 max-w-sm text-sm leading-relaxed text-sky-100/70">SEMPA’nın dijital dünyası. İçerikler, görseller ve her dilde aynı güçlü marka deneyimi.</p></div>
   <div className="flex items-center justify-between border-t border-white/15 pt-6 text-xs text-sky-100/60"><span>SEMPA • 1972’den beri</span><span>Content Studio / 01</span></div>
  </section>
  <section className="flex items-center justify-center bg-[radial-gradient(ellipse_at_top_right,#d1e7ff,transparent_65%)] p-7 sm:p-14">
   <div className="w-full max-w-[390px]"><Image src="/header/sempa-blue.png" alt="SEMPA" width={155} height={40} className="mb-14 h-auto w-36 lg:hidden"/>
    <div className="mb-7 flex size-12 items-center justify-center rounded-2xl border border-white bg-white/75 text-[#005eff] shadow-sm"><LuLockKeyhole size={22}/></div>
    <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#4687b8]">YÖNETİCİ GİRİŞİ</p><h2 className="mt-2 text-4xl font-semibold tracking-tight text-[#14365a]">Tekrar hoş geldiniz.</h2><p className="mb-9 mt-3 text-sm text-slate-500">İçeriklerinizi yönetmek için hesabınıza giriş yapın.</p>
    <form onSubmit={submit} className="space-y-5">
     <label className="block text-sm font-medium">Kullanıcı adı<input name="username" autoComplete="username" required className="mt-2 h-12 w-full rounded-xl border border-[#d4e1ef] bg-white/85 px-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" placeholder="Kullanıcı adınız"/></label>
     <label className="block text-sm font-medium">Şifre<span className="relative mt-2 block"><input name="password" type={visible?"text":"password"} autoComplete="current-password" required className="h-12 w-full rounded-xl border border-[#d4e1ef] bg-white/85 px-4 pr-12 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" placeholder="Şifreniz"/><button type="button" aria-label={visible?"Şifreyi gizle":"Şifreyi göster"} onClick={()=>setVisible(!visible)} className="absolute right-4 top-4 text-slate-400">{visible?<LuEyeOff/>:<LuEye/>}</button></span></label>
     {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
     <button disabled={pending} className="flex h-12 w-full items-center justify-between rounded-full bg-linear-to-r from-[#005eff] to-[#0030b8] px-6 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:shadow-blue-600/35 disabled:opacity-60">{pending?"Giriş yapılıyor…":"Panele giriş yap"}<LuArrowUpRight size={20}/></button>
    </form><p className="mt-12 text-xs text-[#9ab0c6]">SEMPA dijital içerik yönetimi</p>
   </div>
  </section>
 </main>;
}

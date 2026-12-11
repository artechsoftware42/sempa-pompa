"use client";
import {useCallback,useEffect,useRef,useState} from 'react';
import {LuUsers,LuMail,LuSave,LuPlus,LuSearch,LuArrowUpRight,LuLoaderCircle,LuBell,LuCircleCheck,LuRefreshCw,LuSend,LuOctagonPause,LuTrash2} from 'react-icons/lu';
import {NEWSLETTER_SENDING_NOTICE,newsletterLanguage,type NewsletterDraft,type NewsletterSubscriber,type NewsletterCampaign} from '@/lib/content/newsletter';
const field="mt-2 w-full rounded-xl border border-[#dce5f0] bg-[#fafcff] px-3.5 py-3 text-sm text-[#273b53] outline-none focus:border-[#005eff] focus:bg-white focus:ring-4 focus:ring-blue-500/5";
const button="inline-flex items-center justify-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2.5 text-xs text-[#0d5792] disabled:opacity-40";
function fresh():NewsletterDraft{return {id:'',name:'',subject:'',body:'',locale:'all',attachments:[],version:0,updated_at:''};}

type Data={subscribers:NewsletterSubscriber[];total:number;stats:{status:string;content:string}[];drafts:NewsletterDraft[];page:number;sent:NewsletterCampaign[];sentTotal:number;queuedCampaignId:string;languageStats:{locale:string;count:number}[];sendingEnabled:boolean;recipientMode?:'verified_only'|'arbitrary'|'unknown'};
export default function NewsletterManager({onDirty,search=''}:{onDirty:(dirty:boolean)=>void;search?:string}){
 const [view,setView]=useState<'subscribers'|'campaigns'>('subscribers'),[data,setData]=useState<Data>({subscribers:[],total:0,stats:[],drafts:[],page:0,sent:[],sentTotal:0,queuedCampaignId:'',languageStats:[],sendingEnabled:false}),[query,setQuery]=useState(''),[status,setStatus]=useState('all'),[page,setPage]=useState(0),[historyPage,setHistoryPage]=useState(0),[clearingHistory,setClearingHistory]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState(''),[draft,setDraft]=useState<NewsletterDraft>(fresh),[dirty,setDirty]=useState(false),[saving,setSaving]=useState(false),[uploading,setUploading]=useState(false),[pendingSubscriber,setPendingSubscriber]=useState(''),[starting,setStarting]=useState(false);
 const controller=useRef<AbortController|null>(null),saveLock=useRef(false),campaignLock=useRef(false),subscriberLock=useRef(false);
 const load=useCallback(async(quiet=false)=>{controller.current?.abort();const current=new AbortController();controller.current=current;if(!quiet)setLoading(true);setError('');try{const params=new URLSearchParams({q:query||search,status,page:String(page),historyPage:String(historyPage)}),response=await fetch('/api/admin/newsletter?'+params,{cache:'no-store',signal:current.signal}),body=await response.json();if(!response.ok)throw Error(body.error);setData(body);}catch(error){if(!current.signal.aborted)setError(error instanceof Error?error.message:'Veriler yüklenemedi.');}finally{if(!current.signal.aborted)setLoading(false);}},[query,search,status,page,historyPage]);
 useEffect(()=>{const timer=setTimeout(()=>{void load();},250);return()=>{clearTimeout(timer);controller.current?.abort();};},[load]);
 useEffect(()=>{onDirty(dirty||uploading);if(!dirty&&!uploading)return;const before=(event:BeforeUnloadEvent)=>event.preventDefault();window.addEventListener('beforeunload',before);return()=>window.removeEventListener('beforeunload',before);},[dirty,uploading,onDirty]);
 useEffect(()=>{const focus=()=>void load(true);window.addEventListener('focus',focus);return()=>window.removeEventListener('focus',focus);},[load]);
 useEffect(()=>{const campaignId=data.queuedCampaignId;if(!campaignId)return;let live=true;const timer=setTimeout(async()=>{try{const response=await fetch('/api/admin/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'process',id:campaignId})});if(!response.ok)throw Error('Gönderim kuyruğu devam ettirilemedi.');if(live)await load(true);}catch(error){if(live)setError(error instanceof Error?error.message:'Gönderim durumu yüklenemedi.');}},7000);return()=>{live=false;clearTimeout(timer);};},[data,load]);
 const stats={active:Number(data.stats.find(row=>row.status==='active')?.content??0),pending:Number(data.stats.find(row=>row.status==='pending')?.content??0),unsubscribed:Number(data.stats.find(row=>row.status==='unsubscribed')?.content??0)};
 async function clearHistory() {
  if(clearingHistory||!window.confirm('Şu ana kadar gönderilen duyurular geçmişten kaldırılsın mı?'))return;
  setClearingHistory(true);setError('');setNotice('');
  try {
   const response=await fetch('/api/admin/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'clear-history'})});
   const body=await response.json();
   if(!response.ok)throw Error(body.error);
   setHistoryPage(0);
   setData(previous=>({...previous,sent:[],sentTotal:0}));
   if(historyPage===0)await load(true);
   setNotice('Duyuru geçmişi temizlendi.');
  }catch(error){setError(error instanceof Error?error.message:'Duyuru geçmişi temizlenemedi.');}
  finally{setClearingHistory(false);}
 }
 const messageReady=Boolean(draft.subject.trim()&&draft.body.trim());
 const recipientCount=draft.locale==='all'?stats.active:Number(data.languageStats.find(row=>row.locale===draft.locale)?.count??0);
 async function persistDraft(){const response=await fetch('/api/admin/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',draft})}),body=await response.json();if(!response.ok)throw Error(body.error);const saved=body.draft as NewsletterDraft;setDraft(saved);setDirty(false);return saved;}
 async function send(){if(campaignLock.current||saveLock.current||uploading)return;if(!messageReady){setError('Konu ve mesajı doldurun.');return;}if(!recipientCount){setError('Seçili dilde doğrulanmış aktif abone yok.');return;}if(!data.sendingEnabled){setError('E-posta gönderim ayarları eksik.');return;}if(!window.confirm(`“${draft.subject}” başlıklı duyuru ${recipientCount} doğrulanmış aktif aboneye gönderilecek. Gönderimi başlatmak istiyor musunuz?`))return;campaignLock.current=true;setStarting(true);setError('');setNotice('');try{const saved=dirty||!draft.id?await persistDraft():draft;const response=await fetch('/api/admin/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'send',id:saved.id,version:saved.version})}),body=await response.json();if(!response.ok)throw Error(body.error);setNotice('Gönderim kuyruğa alındı.');await load(true);}catch(error){setError(error instanceof Error?error.message:'Gönderim başlatılamadı.');}finally{campaignLock.current=false;setStarting(false);}}

 function edit<K extends keyof NewsletterDraft>(key:K,value:NewsletterDraft[K]){setDraft(previous=>({...previous,[key]:value}));setDirty(true);setNotice('');}
 function choose(next:NewsletterDraft){if(dirty&&!window.confirm('Kaydedilmemiş taslağı bırakmak istiyor musunuz?'))return;setDraft({...fresh(),...next,attachments:next.attachments??[]});setDirty(false);setNotice('');setView('campaigns');}
 async function save(){if(saveLock.current||campaignLock.current||uploading)return;saveLock.current=true;setSaving(true);setError('');setNotice('');try{await persistDraft();setNotice('Duyuru taslağı kaydedildi. Henüz e-posta gönderilmedi.');await load();}catch(error){setError(error instanceof Error?error.message:'Taslak kaydedilemedi.');}finally{setSaving(false);saveLock.current=false;}}

 async function upload(files:File[]){if(!files.length||uploading)return;const current=draft.attachments??[];if(current.length+files.length>5||[...current,...files].reduce((total,f)=>total+f.size,0)>10*1024*1024){setError('En fazla 5 dosya ve toplam 10 MB ekleyebilirsiniz.');return;}setUploading(true);setError('');try{const form=new FormData();files.forEach(file=>form.append('files',file));const response=await fetch('/api/admin/newsletter/attachments',{method:'POST',body:form}),body=await response.json();if(!response.ok)throw Error(body.error);edit('attachments',[...current,...body.files]);}catch(error){setError(error instanceof Error?error.message:'Dosyalar yüklenemedi.');}finally{setUploading(false);}}
 async function deleteDraft(row: NewsletterDraft) {
  if(saveLock.current||campaignLock.current||uploading)return;
  if(!window.confirm('Bu taslak kalıcı olarak silinsin mi?'))return;
  saveLock.current=true;setSaving(true);setError('');setNotice('');
  try {
   const response=await fetch('/api/admin/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'delete-draft',id:row.id,version:row.version})});
   const body=await response.json();
   if(!response.ok)throw Error(body.error);
   if(draft.id===row.id){setDraft(fresh());setDirty(false);}
   setData(previous=>({...previous,drafts:previous.drafts.filter(item=>item.id!==row.id)}));
   setNotice('Taslak silindi.');
   await load(true);
  } catch(error) {setError(error instanceof Error?error.message:'Taslak silinemedi.');}
  finally {setSaving(false);saveLock.current=false;}
 }
 async function manageSubscriber(row: NewsletterSubscriber, action: 'unsubscribe' | 'delete-subscriber') {
  if (subscriberLock.current) return;
  const deleting = action === 'delete-subscriber';
  const message = deleting
   ? row.email + ' aboneler listesinden silinsin mi? Bu işlem geri alınamaz.'
   : row.email + ' için abonelik durdurulsun mu? Bu adres gelecek duyuruların alıcılarından çıkarılır.';
  if (!window.confirm(message)) return;
  subscriberLock.current = true;
  setPendingSubscriber(row.id);
  setError('');
  setNotice('');
  try {
   const response = await fetch('/api/admin/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, id: row.id }),
   });
   const body = await response.json();
   if (!response.ok) throw Error(body.error);
   if (page > 0 && data.subscribers.length === 1 && (deleting || status !== 'all')) setPage(page - 1);
   else await load(true);
   setNotice(deleting ? 'Abone silindi.' : 'Abonelik durduruldu.');
  } catch (error) {
   setError(error instanceof Error ? error.message : 'İşlem tamamlanamadı.');
  } finally {
   subscriberLock.current = false;
   setPendingSubscriber('');
  }
 }

 return <div className="min-w-0 space-y-6 [&_button]:max-w-full [&_input]:min-w-0 [&_select]:min-w-0">
 <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[{label:'Doğrulanmış aboneler',value:stats.active,Icon:LuUsers},{label:'Doğrulama bekleyenler',value:stats.pending,Icon:LuMail},{label:'Durdurulan abonelikler',value:stats.unsubscribed,Icon:LuCircleCheck},{label:'Kaydedilen taslaklar',value:data.drafts.length,Icon:LuMail}].map(({label,value,Icon})=><div key={label} className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-white bg-white/80 p-5 shadow-sm"><div className="min-w-0"><p className="m-0 text-xs leading-relaxed text-slate-400">{label}</p><p className="mb-0 mt-2 text-3xl text-[#214d79]">{value}</p></div><Icon className="size-6 shrink-0 text-blue-400"/></div>)}</div>
 <div className="rounded-2xl border border-blue-100 bg-linear-to-r from-blue-50 to-white p-5 text-sm leading-relaxed text-[#446b91]"><div className="mb-1 flex items-center gap-2 font-semibold text-[#0d5792]"><LuBell/>Doğrulanmış abonelere gönderim</div>{NEWSLETTER_SENDING_NOTICE}</div>
 <div className="flex min-w-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between"><div role="tablist" aria-label="Newsletter yönetimi" className="flex min-w-0 rounded-2xl border border-blue-100 bg-white p-1 sm:w-fit sm:rounded-full">{[['subscribers','Aboneler'],['campaigns','Duyuru gönder']].map(([id,label])=><button key={id} role="tab" aria-selected={view===id} onClick={()=>setView(id as typeof view)} className={'min-w-0 flex-1 rounded-xl px-4 py-2.5 text-xs leading-relaxed sm:flex-none sm:rounded-full '+(view===id?'bg-[#005eff] text-white':'text-[#708ca8]')}>{label}</button>)}</div><div className="flex min-w-0 flex-wrap items-center gap-2"><button type="button" onClick={()=>void load()} className={button} disabled={loading}><LuRefreshCw className={loading?'animate-spin':''}/>Yenile</button>{view==='campaigns'&&<><button disabled={saving||starting||uploading} onClick={()=>choose(fresh())} className={button}><LuPlus/>Yeni duyuru</button><button disabled={saving||starting||uploading||!dirty} onClick={()=>void save()} className={button+' bg-[#005eff]! text-white!'}>{saving?<LuLoaderCircle className="animate-spin"/>:<LuSave/>}{saving?'Kaydediliyor…':'Taslağı kaydet'}</button></>}</div></div>
 {data.recipientMode==='verified_only'&&<p className="rounded-xl border border-amber-100 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">Cloudflare yalnızca hesabınızda önceden doğrulanan adreslere e-posta gönderiyor. Genel abonelere onay e-postası ve duyuru göndermek için Cloudflare Email Sending’de dış alıcılara gönderim etkinleştirilmeli.</p>}
 {error&&<p role="alert"  className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{error}</p>}{notice&&<p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">{notice}</p>}
 {view==='subscribers'?<section className="overflow-hidden rounded-3xl border border-[#dfe8f3] bg-white"><div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row"><label className="relative min-w-0 flex-1"><span className="sr-only">Abone e-postası ara</span><LuSearch className="absolute left-3 top-3.5 text-slate-400"/><input value={query} onChange={event=>{setQuery(event.target.value);setPage(0);}} placeholder="E-posta adresinde ara…" className={field+' mt-0! pl-10'}/></label><select aria-label="Abonelik durumu" value={status} onChange={event=>{setStatus(event.target.value);setPage(0);}} className={field+' mt-0! sm:w-48'}><option value="all">Tüm aboneler</option><option value="active">Doğrulanmış</option><option value="pending">Doğrulama bekliyor</option><option value="unsubscribed">Durdurulan</option></select></div><div className="overflow-x-auto overscroll-x-contain"><table className="w-full text-left text-xs"><thead className="bg-[#f5f9ff] text-[#7991ab]"><tr>{['E-posta adresi','Kayıt dili','Durum','Onay tarihi',''].map((label,index)=><th key={index} className="whitespace-nowrap px-5 py-4 font-medium">{label}</th>)}</tr></thead><tbody>{data.subscribers.map(row=><tr key={row.id} className="border-t border-slate-100"><td className="max-w-64 break-all px-5 py-4 text-[#264b73]">{row.email}<span className="mt-1 block text-[10px] text-slate-400">{row.source}</span></td><td className="whitespace-nowrap px-5 py-4 text-slate-500">{newsletterLanguage(row.locale)}</td><td className="px-5 py-4"><span className={'whitespace-nowrap rounded-full px-3 py-1 '+(row.status==='active'?'bg-emerald-50 text-emerald-700':'bg-slate-100 text-slate-500')}>{row.status==='active'?'Doğrulanmış':row.status==='pending'?'Doğrulama bekliyor':'Durduruldu'}</span>{row.status==='pending'&&(row.verification_state==='failed'||row.verification_state==='unknown')&&<span className="mt-2 block text-[10px] text-rose-700">{row.verification_state==='failed'?'Onay e-postası gönderilemedi':'Gönderim sonucu belirsiz'}</span>}{row.verified_at&&row.status==='active'&&<span className="mt-2 block whitespace-nowrap text-[10px] text-slate-400">{new Date(row.verified_at).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})}</span>}</td><td className="whitespace-nowrap px-5 py-4 text-slate-400">{new Date(row.consented_at).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})}</td><td className="px-5 py-4"><div className="flex flex-wrap items-center gap-2">{row.status!=='unsubscribed'&&<button type="button" disabled={!!pendingSubscriber} onClick={()=>void manageSubscriber(row,'unsubscribe')} className={button+' cursor-pointer whitespace-nowrap'}><LuOctagonPause aria-hidden="true"/>Durdur</button>}<button type="button" disabled={!!pendingSubscriber} onClick={()=>void manageSubscriber(row,'delete-subscriber')} className={button+' cursor-pointer whitespace-nowrap text-rose-700'} aria-label={row.email+' aboneliğini sil'}><LuTrash2 aria-hidden="true"/>Sil</button>{pendingSubscriber===row.id&&<LuLoaderCircle className="animate-spin text-blue-600" aria-label="İşleniyor"/>}</div></td></tr>)}</tbody></table></div>{!data.subscribers.length&&<p className="p-10 text-center text-sm text-slate-400">{loading?'Aboneler yükleniyor…':'Henüz eşleşen abone yok.'}</p>}<div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-5 text-xs text-slate-400"><span>{data.total} abone{loading?' · Güncelleniyor…':''}</span><div className="flex gap-3"><button disabled={!page||loading} onClick={()=>setPage(value=>value-1)} className={button}>Önceki</button><button disabled={(page+1)*50>=data.total||loading} onClick={()=>setPage(value=>value+1)} className={button}>Sonraki</button></div></div></section>:<>
 <section className="min-w-0 rounded-3xl border border-[#dfe8f3] bg-white p-5 sm:p-6">
 <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h2 className="m-0 text-lg font-semibold text-[#264b73]">Mesaj gönder</h2><span className="text-xs text-slate-400">{dirty?'Kaydedilmedi':draft.id?'Güncel':'Yeni mesaj'}</span></div>
 <fieldset disabled={saving||starting||uploading} className="min-w-0 space-y-5 border-0 p-0">
 <label className="block text-xs text-[#718aa4]">Konu<input maxLength={180} value={draft.subject} onChange={event=>edit('subject',event.target.value)} className={field}/></label>
 <label className="block text-xs text-[#718aa4]">Mesaj<textarea rows={10} maxLength={12000} value={draft.body} onChange={event=>edit('body',event.target.value)} className={field+' resize-y leading-relaxed'} placeholder="Mesajınızı yazın…"/></label>
 <label className="block text-xs text-[#718aa4]">Alıcı dili<select value={draft.locale} onChange={event=>edit('locale',event.target.value as NewsletterDraft['locale'])} className={field}><option value="all">Tüm dillerdeki aktif aboneler</option><option value="tr">Türkçe</option><option value="en">English</option><option value="es">Español</option><option value="ru">Русский</option></select></label>
 <div className="border-t border-slate-100 pt-5"><h3 className="m-0 text-sm font-semibold text-[#264b73]">Ekler</h3><p className="text-xs leading-relaxed text-slate-400">PDF veya görsel ekleyin. En fazla 5 dosya, toplam 10 MB. Ekler e-postayla birlikte gönderilir.</p><input aria-label="PDF veya görsel yükle" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.gif,.webp" disabled={(draft.attachments?.length??0)>=5} onChange={event=>{const files=Array.from(event.target.files??[]);event.target.value='';void upload(files);}} className="block w-full min-w-0 text-xs text-slate-500 file:mr-3 file:rounded-full file:border-0 file:bg-blue-50 file:px-4 file:py-3 file:text-blue-700"/>
 <ul className="mt-4 list-none space-y-2 p-0">{draft.attachments?.map(file=><li key={file.id} className="flex min-w-0 items-center justify-between gap-3 rounded-xl bg-slate-50 p-3"><div className="min-w-0"><a href={'/api/admin/newsletter/attachments?id='+file.id} className="block break-all text-sm text-blue-700">{file.name}</a><span className="text-xs text-slate-400">{(file.size/1024/1024).toLocaleString('tr-TR',{maximumFractionDigits:2})} MB</span></div><button type="button" onClick={()=>edit('attachments',draft.attachments?.filter(f=>f.id!==file.id))} className="shrink-0 text-xs text-rose-600" aria-label={file.name+' ekini kaldır'}>Kaldır</button></li>)}</ul></div>
 <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5"><p className="m-0 text-xs text-slate-500"><strong>{recipientCount}</strong> doğrulanmış aktif abone</p><div className="flex flex-wrap gap-3"><button type="button" onClick={()=>void save()} disabled={saving||uploading||!dirty} className={button}><LuSave/>{saving?'Kaydediliyor…':'Kaydet'}</button><button type="button" onClick={()=>void send()} disabled={starting||saving||uploading||!messageReady||!data.sendingEnabled||!recipientCount} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#005eff] px-5 py-3 text-sm text-white disabled:opacity-40"><LuSend/>{starting?'Başlatılıyor…':'Gönder'}</button></div></div>
 <p className="m-0 text-xs text-slate-400" role="status">{!messageReady?'Göndermek için konu ve mesajı doldurun.':!recipientCount?'Seçili dilde doğrulanmış aktif abone yok.':!data.sendingEnabled?'E-posta gönderim ayarları eksik.':uploading?'Dosyaların yüklenmesi bekleniyor…':dirty||!draft.id?'Gönderirken mesajınız otomatik kaydedilir.':'Mesajınız gönderime hazır.'}</p>
 </fieldset>{uploading&&<p role="status" className="mt-4 flex items-center gap-2 text-sm text-blue-600"><LuLoaderCircle className="animate-spin"/>Dosyalar yükleniyor…</p>}
 </section>
 <section className="min-w-0 rounded-3xl border border-[#dfe8f3] bg-white p-5 sm:p-6">
  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
   <h2 className="m-0 text-lg font-semibold text-[#264b73]">Gönderilen duyurular</h2>
   {data.sentTotal>0&&<button type="button" disabled={clearingHistory} onClick={()=>void clearHistory()} className={button+' text-rose-700'}><LuTrash2 aria-hidden="true"/>Geçmişi temizle</button>}
  </div>
  <div className="space-y-3">
   {data.sent.map(row=><article key={row.id} className="min-w-0 rounded-2xl border border-blue-100 p-4">
    <h3 className="m-0 break-words text-sm font-semibold text-[#264b73]">{row.subject}</h3>
    <p className="mt-1 text-[10px] text-slate-500">{new Date(row.created_at).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})} · {newsletterLanguage(row.locale)}</p>
    <p className="mb-0 whitespace-pre-wrap break-words text-sm text-slate-700">{row.body}</p>
   </article>)}
  </div>
  {!data.sentTotal&&<p className="text-sm text-slate-500">Henüz gönderilmiş duyuru yok.</p>}
  {(data.sentTotal>10||historyPage>0)&&<nav aria-label="Gönderilen duyurular sayfaları" className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-600">
   <button type="button" className={button} disabled={historyPage===0||loading||clearingHistory} onClick={()=>setHistoryPage(page=>page-1)}>Önceki</button>
   <span>Sayfa {historyPage+1} / {Math.max(1,Math.ceil(data.sentTotal/10))}</span>
   <button type="button" className={button} disabled={(historyPage+1)*10>=data.sentTotal||loading||clearingHistory} onClick={()=>setHistoryPage(page=>page+1)}>Sonraki</button>
  </nav>}
 </section>
 <section className="rounded-3xl border border-[#dfe8f3] bg-white p-5 sm:p-6"><h2 className="mt-0 text-lg font-semibold text-[#264b73]">Kaydedilen taslaklar</h2><div className="grid gap-3 md:grid-cols-2">{data.drafts.filter(row=>!search||[row.name,row.subject].join(' ').toLocaleLowerCase('tr').includes(search.toLocaleLowerCase('tr'))).map(row=><div key={row.id} className="flex items-center gap-3 rounded-xl border border-blue-100 bg-[#fafcff] p-4"><button type="button" disabled={saving||starting||uploading} onClick={()=>choose(row)} className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left"><div className="min-w-0"><strong className="block truncate text-sm text-[#264b73]">{row.subject}</strong><span className="mt-2 block text-[10px] text-slate-400">{new Date(row.updated_at).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})} · {row.locale.toUpperCase()}</span></div><LuArrowUpRight className="shrink-0 text-blue-400"/></button><button type="button" disabled={saving||starting||uploading} onClick={()=>void deleteDraft(row)} className={button+' shrink-0 text-rose-700'} aria-label={(row.subject||row.name)+' taslağını sil'}><LuTrash2 aria-hidden="true"/>Sil</button></div>)}</div>{!data.drafts.length&&<p className="text-sm text-slate-400">Henüz kaydedilmiş duyuru yok. Yeni bir mesaj oluşturun.</p>}</section>
 </>}
 </div>;
}

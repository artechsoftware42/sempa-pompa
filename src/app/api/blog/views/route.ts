import {NextResponse} from "next/server";
import {sameOrigin} from "@/lib/server/admin-auth";
import {d1} from "@/lib/server/about-store";
export async function POST(request:Request){
 if(!sameOrigin(request))return NextResponse.json({error:"İstek doğrulanamadı."},{status:403});
 try{
  if(Number(request.headers.get("content-length"))>1024)throw Error("İstek çok büyük.");const {articleId,eventId}=await request.json();
  if(typeof articleId!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(articleId)||typeof eventId!=="string"||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(eventId))throw Error("Görüntülenme kaydı geçersiz.");
  const exists="EXISTS(SELECT 1 FROM blog_content a,json_each(a.content,'$.articles') article WHERE a.section='blog_articles' AND a.locale='en' AND json_extract(article.value,'$.id')=?)";
  const rows=await d1({batch:[
   {sql:`INSERT INTO blog_view_events(event_id,article_id,created_at) SELECT ?,?,datetime('now') WHERE ${exists} ON CONFLICT(event_id) DO NOTHING`,params:[eventId,articleId,articleId]},
   {sql:"INSERT INTO blog_views(article_id,total) SELECT article_id,1 FROM blog_view_events WHERE event_id=? AND article_id=? AND changes()=1 ON CONFLICT(article_id) DO UPDATE SET total=total+1",params:[eventId,articleId]},
   {sql:`SELECT COALESCE((SELECT total FROM blog_views WHERE article_id=?),0) AS content WHERE ${exists}`,params:[articleId,articleId]},
   {sql:"DELETE FROM blog_view_events WHERE created_at<datetime('now','-7 days')"},
  ]});
  if(!rows[2].results.length)return NextResponse.json({error:"Blog bulunamadı."},{status:404});
  return NextResponse.json({views:Number(rows[2].results[0].content)},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Görüntülenme kaydedilemedi."},{status:503});}
}

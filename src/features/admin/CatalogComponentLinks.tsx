import {LuArrowUpRight,LuBlocks} from 'react-icons/lu';
export const CATALOG_COMPONENT_SECTIONS=[
 {key:'solutions_map',title:'Solutions Map',description:'Ortak çözümler haritasının yönetim alanı.'},
 {key:'robot_hand',title:'Robot Hand',description:'Ortak robot el bileşeninin yönetim alanı.'},
] as const;
export const PRODUCT_DETAIL_COMPONENT_SECTIONS=[{key:'robot_hand',title:'Robot Hand',description:'Ortak robot el bileşeninin yönetim alanı.'},{key:'related_products',title:'Related Other Products',description:'Ortak kaydırılan ürün görsellerinin yönetim alanı.'}] as const;
export default function CatalogComponentLinks({section,onNavigate}:{section:string;onNavigate:(href:string)=>void}){
 const newsletter=section==="chrome_newsletter",map=section==="solutions_map",related=section==="related_products";
 const target=newsletter?"newsletter":map?"solutions-map":related?"related-products":"robot-hand";
 return <aside data-catalog-component-link className="rounded-2xl border border-blue-100 bg-linear-to-br from-white to-blue-50/70 p-6">
  <LuBlocks className="mb-3 text-blue-500" size={25}/>
  <h3 className="text-base font-semibold text-[#27577e]">{newsletter?'Newsletter':map?'Solutions Map':related?'Related Other Products':'Robot Hand'}</h3>
  <p className="text-sm leading-relaxed text-[#728fa9]">{newsletter?'Bülten başlığını, form metinlerini ve onay yazısını ortak bileşenden düzenleyebilirsiniz.':map?'Bu sayfadaki haritalar, harita üzerindeki noktalar, pompa görselleri ve metinler Componentler → Solutions Map bölümünden yönetilir.':related?'Bu sayfadaki kaydırılan ürün görselleri Componentler → Related Products bölümünden yönetilir. Bu bileşen yalnızca ortak görselleri içerir.':'Bu sayfadaki robot el alanının başlığı, açıklaması, butonu ve görselleri Componentler → Robot Hand bölümünden yönetilir.'}</p>
  <p className="text-xs leading-relaxed text-[#93a9bd]">Metinler her dil için ayrı düzenlenir. Görseller tüm dillerde ortaktır. Burada yapılan değişiklikler bu bileşeni kullanan tüm sayfalara uygulanır.</p>
  <button type="button" onClick={()=>onNavigate('/admin/components/'+target)} className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#005eff] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#0044c4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500">{newsletter?'Newsletter İçeriklerini Düzenle':map?'Solutions Map’i Düzenle':related?'Related Products’ı Düzenle':'Robot Hand’i Düzenle'}<LuArrowUpRight aria-hidden="true"/></button>
 </aside>;
}

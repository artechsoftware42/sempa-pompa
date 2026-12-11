import type {Locale} from "./about-us";
export const SEMPA_GLOBAL_DEFAULT={
 heading:{title:"Sempa Global",subtitle:"Powering the World"},
 countries:{value:"100+",titleLine1:"Export",titleLine2:"Countries",description:"Delivering fluid engineering excellence to industries worldwide."},
 rate:{value:"68%",titleLine1:"Export",titleLine2:"Rate",description:"Powering industries worldwide."},
 join:{title:"Join Sempa Global",description:"Sempa, a manufacturer and investor of pump technologies, invites you to the world pump movement. Make your pre-application now.",button:{text:"Apply",href:"/career"}},
 images:{forklift:"/home/sempa-global/forklift.png"},videos:{world:{src:"/home/sempa-global/sempa-global.webm"}}
};
export type SempaGlobalContent=typeof SEMPA_GLOBAL_DEFAULT;
export const SEMPA_GLOBAL_DEFAULTS:Record<Locale,SempaGlobalContent>={
 en:SEMPA_GLOBAL_DEFAULT,
 tr:{...SEMPA_GLOBAL_DEFAULT,heading:{title:"Sempa Global",subtitle:"Dünyaya Güç Veriyoruz"},countries:{value:"100+",titleLine1:"İhracat",titleLine2:"Ülkesi",description:"Dünya çapında endüstrilere üstün akışkan mühendisliği sunuyoruz."},rate:{value:"68%",titleLine1:"İhracat",titleLine2:"Oranı",description:"Dünya çapında endüstrilere güç veriyoruz."},join:{title:"Sempa Global’e Katılın",description:"Pompa teknolojileri üreticisi ve yatırımcısı Sempa, sizi dünya pompa hareketine davet ediyor. Ön başvurunuzu hemen yapın.",button:{text:"Başvur",href:"/career"}}},
 es:{...SEMPA_GLOBAL_DEFAULT,heading:{title:"Sempa Global",subtitle:"Impulsando el Mundo"},countries:{value:"100+",titleLine1:"Países de",titleLine2:"Exportación",description:"Excelencia en ingeniería de fluidos para industrias de todo el mundo."},rate:{value:"68%",titleLine1:"Tasa de",titleLine2:"Exportación",description:"Impulsando industrias en todo el mundo."},join:{title:"Únase a Sempa Global",description:"Sempa, fabricante e inversor en tecnologías de bombeo, le invita al movimiento mundial de bombas. Envíe su solicitud preliminar ahora.",button:{text:"Solicitar",href:"/career"}}},
 ru:{...SEMPA_GLOBAL_DEFAULT,heading:{title:"Sempa Global",subtitle:"Энергия для всего мира"},countries:{value:"100+",titleLine1:"Страны",titleLine2:"экспорта",description:"Передовые технологии перекачивания для промышленности по всему миру."},rate:{value:"68%",titleLine1:"Доля",titleLine2:"экспорта",description:"Обеспечиваем работу промышленности по всему миру."},join:{title:"Присоединяйтесь к Sempa Global",description:"Sempa, производитель и инвестор в насосные технологии, приглашает вас присоединиться к мировому насосному движению. Подайте предварительную заявку сейчас.",button:{text:"Подать заявку",href:"/career"}}}
};

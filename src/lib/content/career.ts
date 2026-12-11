import defaults from "./career-defaults.json";
import type {Locale} from "./about-us";
export type CareerContent=typeof defaults.en;
export type CareerPosition=CareerContent["vacancies"]["positions"][number];
export type CareerSection=keyof CareerContent;
export const CAREER_DEFAULTS:Record<Locale,CareerContent>=defaults;

function searchText(value:string){return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i");}
export function filterCareerPositions(positions:CareerPosition[],query:string,department:string,employmentType:string){
 const search=searchText(query.trim());
 return positions.filter(position=>(!department||position.department===department)&&(!employmentType||position.employmentType===employmentType)&&(!search||searchText([position.title,position.location,position.department,...position.keywords].join(" ")).includes(search)));
}

export function careerApplicationOptions(content:Pick<CareerContent,"vacancies"|"application">){
 const choices=new Map(content.vacancies.positions.map(position=>[position.id,{id:position.id,label:position.title}]));
 for(const option of content.application.target.options)choices.set(option.id,option);
 return [...choices.values()];
}
export function careerSelectionText(text:string,limit:number,count=0){return text.replaceAll("{limit}",String(limit)).replaceAll("{count}",String(count));}

import type {EServiceContent} from "./digital-pages";
export type EServiceApplicationType="request"|"network";
export type EServiceValues={expertise:string;serial:string;requestType:string;location:string;contact:string;company:string;phone:string;details:string};
export function validateEServiceFields(input:Record<string,unknown>,type:EServiceApplicationType,copy:EServiceContent["service_form"]){
 const fields:Record<string,string>={},values={} as EServiceValues;
 const limits={expertise:200,serial:160,requestType:100,location:200,contact:160,company:200,phone:30,details:10000};
 for(const [key,max] of Object.entries(limits)){
  const value=input[key];
  if(typeof value!=="string"||value.length>max){fields[key]=copy.common.requiredError;values[key as keyof EServiceValues]="";}
  else values[key as keyof EServiceValues]=value.trim();
 }
 for(const key of ["expertise","requestType","location","contact","phone","details"] as const)if(!values[key])fields[key]=copy.common.requiredError;
 if(values.phone&&!/^0\d{10}$/.test(values.phone.replace(/\s/g,"")))fields.phone=copy.common.phoneError;
 if(!copy[type].options.some(option=>option.id===values.requestType))fields.requestType=copy.common.requiredError;
 return {fields,values};
}

export const GLOBAL_FORM_LIMITS={companyName:200,countryCity:200,contactPerson:160,businessEmail:254,phone:40,inquiryType:200,projectSpecifications:10000} as const;
export type GlobalInquiryValues=Record<keyof typeof GLOBAL_FORM_LIMITS,string>;
export function validateGlobalInquiry(input:Record<string,unknown>){
 const values={} as GlobalInquiryValues,fields:string[]=[];
 for(const [key,limit] of Object.entries(GLOBAL_FORM_LIMITS)){const value=input[key];values[key as keyof GlobalInquiryValues]=typeof value==='string'?value.trim():'';if(typeof value!=='string'||!value.trim()||value.trim().length>limit||/[\u0000]/.test(value))fields.push(key);}
 if(!/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(values.businessEmail))fields.push('businessEmail');
 if(!/^[+\d() .-]{7,40}$/.test(values.phone)||values.phone.replace(/\D/g,'').length<7)fields.push('phone');
 if(input.privacyAgreement!=='true')fields.push('privacyAgreement');
 return {values,fields:[...new Set(fields)]};
}

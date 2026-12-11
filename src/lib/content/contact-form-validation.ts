/** Shared browser/server rules: reject invalid contact data before consuming a human-verification token. */
export function validateContactFields(values:Record<string,string>,copy:{requiredError:string;emailError:string;phoneError:string}):Record<string,string>{
 const errors:Record<string,string>={};
 for(const key of ['fullName','companyName','corporateEmail','phoneNumber'])if(!values[key]?.trim())errors[key]=copy.requiredError;
 const email=values.corporateEmail?.trim();if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))errors.corporateEmail=copy.emailError;
 const phone=values.phoneNumber?.trim(),digits=phone?.replace(/\D/g,'')??'';
 if(phone&&(!/^[+\d\s().-]+$/.test(phone)||digits.length<7||digits.length>15))errors.phoneNumber=copy.phoneError;
 return errors;
}

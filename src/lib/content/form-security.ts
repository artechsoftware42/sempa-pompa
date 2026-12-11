import type {Locale} from './about-us';
export const FORM_SECURITY_COPY:Record<Locale,{required:string;unavailable:string;limited:string;label:string}>={
 tr:{required:'Lütfen insan olduğunuzu doğrulayın ve yeniden deneyin.',unavailable:'Güvenlik doğrulaması şu anda kullanılamıyor. Lütfen daha sonra yeniden deneyin.',limited:'Çok fazla deneme yaptınız. Lütfen kısa bir süre bekleyin.',label:'Güvenlik doğrulaması'},
 en:{required:'Please verify that you are human and try again.',unavailable:'Security verification is currently unavailable. Please try again later.',limited:'Too many attempts. Please wait a moment before trying again.',label:'Security verification'},
 es:{required:'Verifique que es una persona e inténtelo de nuevo.',unavailable:'La verificación de seguridad no está disponible. Inténtelo más tarde.',limited:'Demasiados intentos. Espere un momento antes de volver a intentarlo.',label:'Verificación de seguridad'},
 ru:{required:'Подтвердите, что вы человек, и повторите попытку.',unavailable:'Проверка безопасности временно недоступна. Повторите попытку позже.',limited:'Слишком много попыток. Пожалуйста, немного подождите.',label:'Проверка безопасности'},
};

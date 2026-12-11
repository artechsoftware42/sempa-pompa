export const MEDIA_CATEGORIES=[
 {id:'icon',label:'İkonlar'}, {id:'image',label:'Resimler'}, {id:'video',label:'Videolar'},
 {id:'gif',label:'GIF'}, {id:'model',label:'3D Modeller'}, {id:'document',label:'Belgeler'},
] as const;
export type MediaCategory=typeof MEDIA_CATEGORIES[number]['id'];
export type MediaCategoryFilter=MediaCategory|'all';
export type LibraryAsset={name:string;src:string;type:string;size?:number;storage?:string;category?:MediaCategory;categoryOverride?:MediaCategory};
export const MEDIA_FILE_TYPES:Record<string,string>={glb:'model/gltf-binary',svg:'image/svg+xml',ico:'image/x-icon',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',avif:'image/avif',mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime',pdf:'application/pdf',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',ppt:'application/vnd.ms-powerpoint',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',odt:'application/vnd.oasis.opendocument.text',rtf:'application/rtf',txt:'text/plain',zip:'application/zip'};
export const MEDIA_UPLOAD_ACCEPT=Object.keys(MEDIA_FILE_TYPES).map(ext=>'.'+ext).join(',');
export function mediaExtension(name:string){return name.split(/[?#]/)[0].split('.').pop()?.toLowerCase()??'';}
export function isSupportedMediaFile(name:string){const ext=mediaExtension(name);return ext!=='zip'&&Object.hasOwn(MEDIA_FILE_TYPES,ext);}
export function isMediaCategory(value:unknown):value is MediaCategory{return MEDIA_CATEGORIES.some(category=>category.id===value);}
export function inferMediaCategory(asset:Pick<LibraryAsset,'name'|'src'|'type'>):MediaCategory{
 if(asset.type==='image/gif')return 'gif';
 if(asset.type.startsWith('video/'))return 'video';
 if(asset.type==='model/gltf-binary')return 'model';
 if(asset.type.startsWith('image/'))return /(?:icon|logo|favicon|simge|ikon)/i.test(asset.name+' '+asset.src)?'icon':'image';
 return 'document';
}
export function assetCategory(asset:LibraryAsset):MediaCategory{return asset.category??inferMediaCategory(asset);}
export function categoryLabel(category:MediaCategory){return MEDIA_CATEGORIES.find(item=>item.id===category)!.label;}
export type MediaPickerKind='image'|'video'|'document'|'file'|'scene'|'model';
export function compatibleMedia(asset:LibraryAsset,kind:MediaPickerKind){
 if(kind==='model')return asset.type==='model/gltf-binary';
 if(kind==='scene')return asset.type==='model/gltf-binary'||asset.type.startsWith('video/');
 if(kind==='document')return asset.type==='application/pdf';
 if(kind==='file')return /\.(pdf|docx?|xlsx?|pptx?|odt|rtf|txt)$/i.test(asset.name);
 return asset.type.startsWith(kind==='video'?'video/':'image/');
}
export function deletableMedia(asset:LibraryAsset){return asset.storage==='R2'||asset.storage==='Yüklenen';}

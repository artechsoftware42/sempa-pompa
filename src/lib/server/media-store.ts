import "server-only";
import path from "node:path";
export const mediaDirectory=process.env.MEDIA_UPLOAD_DIR || path.join(process.cwd(),".data","media");
export const MEDIA_TYPES:Record<string,string>={glb:"model/gltf-binary",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",gif:"image/gif",avif:"image/avif",mp4:"video/mp4",webm:"video/webm",mov:"video/quicktime",pdf:"application/pdf"};

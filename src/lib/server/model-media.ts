import "server-only";
/** GLB is a single uploaded asset; disallow missing/external companion files. */
export function validGlb(bytes:Buffer){
 try{if(bytes.length<20||bytes.readUInt32LE(0)!==0x46546c67||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length||bytes.readUInt32LE(16)!==0x4e4f534a)return false;const length=bytes.readUInt32LE(12);if(length>bytes.length-20)return false;const json=JSON.parse(bytes.subarray(20,20+length).toString("utf8"));if(json.asset?.version!=="2.0"||!Array.isArray(json.scenes)||!Array.isArray(json.nodes))return false;for(const item of [...json.buffers??[],...json.images??[]])if(item.uri&&!/^data:/i.test(item.uri))return false;let offset=12;while(offset<bytes.length){if(offset+8>bytes.length)return false;offset+=8+bytes.readUInt32LE(offset);}return offset===bytes.length;}catch{return false;}
}

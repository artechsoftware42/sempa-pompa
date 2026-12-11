import { readSiteObject } from "@/lib/server/r2-store";
import manifest from "@/lib/server/site-media-manifest.json";

export const runtime = "nodejs";

const keys: Readonly<Record<string, string>> = manifest;
const cacheControl = "public, max-age=3600, s-maxage=86400";

async function serve(request: Request, { params }: { params: Promise<{ asset: string[] }> }, method: "GET" | "HEAD") {
  const { asset } = await params;
  const path = "/" + asset.join("/");
  if (!Object.hasOwn(keys, path)) return new Response(null, { status: 404 });

  const range = method === "GET" ? request.headers.get("range") : null;
  if (range && !/^bytes=(?:[0-9]+-[0-9]*|-[0-9]+)$/.test(range)) return new Response(null, { status: 416 });

  try {
    const result = await readSiteObject(keys[path], method, range ?? undefined, request.headers.get("if-none-match") ?? undefined);
    const headers = new Headers({
      "Content-Type": result.ContentType ?? "application/octet-stream",
      "Cache-Control": cacheControl,
      "Accept-Ranges": "bytes",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
    });
    if (result.ETag) headers.set("ETag", result.ETag);
    if (result.LastModified) headers.set("Last-Modified", result.LastModified.toUTCString());
    if (result.ContentLength !== undefined) headers.set("Content-Length", String(result.ContentLength));
    if (result.ContentRange) headers.set("Content-Range", result.ContentRange);
    const body = "Body" in result ? result.Body?.transformToWebStream() : null;
    return new Response(body, { status: result.ContentRange ? 206 : 200, headers });
  } catch (error) {
    const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (status === 304) return new Response(null, { status, headers: { "Cache-Control": cacheControl } });
    return new Response(null, {
      status: status === 404 || status === 416 ? status : 502,
      headers: { "Cache-Control": "no-store" },
    });
  }
}

type Context = Parameters<typeof serve>[1];
export function GET(request: Request, context: Context) { return serve(request, context, "GET"); }
export function HEAD(request: Request, context: Context) { return serve(request, context, "HEAD"); }

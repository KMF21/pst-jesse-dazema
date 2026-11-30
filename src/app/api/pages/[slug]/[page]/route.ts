import { readerPageUrl } from "@/lib/server/reader";

/**
 * Streams one reader page image. The private Sanity URL stays on the server;
 * the browser only ever sees /api/pages/<slug>/<n>.
 */
export async function GET(_req: Request, { params }: RouteContext<"/api/pages/[slug]/[page]">) {
  const { slug, page } = await params;
  const n = Number(page);
  if (!/^[a-z0-9-]+$/.test(slug) || !Number.isInteger(n) || n < 1 || n > 2000) {
    return new Response("Not found", { status: 404 });
  }

  const url = await readerPageUrl(slug, n);
  if (!url) return new Response("Not found", { status: 404 });

  const upstream = await fetch(`${url}?w=1200&fm=webp&q=80`);
  if (!upstream.ok || !upstream.body) return new Response("Unavailable", { status: 502 });

  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "image/webp",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      "Content-Disposition": "inline",
      "X-Robots-Tag": "noindex",
    },
  });
}

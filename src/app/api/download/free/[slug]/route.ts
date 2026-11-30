import { NextResponse } from "next/server";
import { getBook } from "@/lib/data";
import { getBookFile } from "@/lib/server/private";

/** Direct download for books marked "Free download" in the Studio. */
export async function GET(req: Request, { params }: RouteContext<"/api/download/free/[slug]">) {
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book?.isFree) return NextResponse.redirect(new URL(`/books/${slug}#donate`, req.url), 303);

  const file = await getBookFile(slug);
  if (!file?.pdfUrl) return new Response("This book's file is not available yet.", { status: 503 });

  const name = file.downloadName || `${slug}.pdf`;
  return NextResponse.redirect(`${file.pdfUrl}?dl=${encodeURIComponent(name)}`, {
    status: 302,
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}

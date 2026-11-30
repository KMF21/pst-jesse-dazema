import { NextResponse } from "next/server";
import { getBook } from "@/lib/data";
import { pdfResponse } from "@/lib/server/pdf-crypto";
import { getBookFile } from "@/lib/server/private";

/** Direct download for books marked "Free download" in the Studio. */
export async function GET(req: Request, { params }: RouteContext<"/api/download/free/[slug]">) {
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book?.isFree) return NextResponse.redirect(new URL(`/books/${slug}#donate`, req.url), 303);

  const file = await getBookFile(slug);
  if (!file?.pdfUrl) return new Response("This book's file is not available yet.", { status: 503 });

  const response = await pdfResponse(file.pdfUrl, file.downloadName || `${slug}.pdf`);
  return response ?? new Response("We couldn't prepare this file. Please try again later.", { status: 503 });
}

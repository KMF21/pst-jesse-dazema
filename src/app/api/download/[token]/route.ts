import { NextResponse } from "next/server";
import { consumeDownload, donationUsable, getDonationByToken } from "@/lib/server/donations";
import { getBookFile } from "@/lib/server/private";

/** Checks the donor's token, uses one download, then hands over the PDF. */
export async function GET(req: Request, { params }: RouteContext<"/api/download/[token]">) {
  const { token } = await params;
  const back = new URL(`/download/${token}`, req.url);

  const donation = await getDonationByToken(token);
  if (!donation || !donationUsable(donation).ok) return NextResponse.redirect(back, 303);

  const file = await getBookFile(donation.bookSlug);
  if (!file?.pdfUrl) return new Response("This book's file is not available yet. Please contact us.", { status: 503 });

  if (!(await consumeDownload(donation))) return NextResponse.redirect(back, 303);

  const name = file.downloadName || `${donation.bookSlug}.pdf`;
  return NextResponse.redirect(`${file.pdfUrl}?dl=${encodeURIComponent(name)}`, {
    status: 302,
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}

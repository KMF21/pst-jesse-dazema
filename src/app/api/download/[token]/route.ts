import { NextResponse } from "next/server";
import { pdfResponse } from "@/lib/server/pdf-crypto";
import { consumeDownload, donationUsable, getDonationByToken } from "@/lib/server/donations";
import { getBookFile } from "@/lib/server/private";

/**
 * Checks the donor's token, prepares the PDF on the server, uses one download,
 * then sends the file. The stored file's address is never shown to the donor.
 */
export async function GET(req: Request, { params }: RouteContext<"/api/download/[token]">) {
  const { token } = await params;
  const back = new URL(`/download/${token}`, req.url);

  const donation = await getDonationByToken(token);
  if (!donation || !donationUsable(donation).ok) return NextResponse.redirect(back, 303);

  const file = await getBookFile(donation.bookSlug);
  if (!file?.pdfUrl) return new Response("This book's file is not available yet. Please contact us.", { status: 503 });

  // Prepare the file first, so a failure never uses up one of the donor's downloads.
  const response = await pdfResponse(file.pdfUrl, file.downloadName || `${donation.bookSlug}.pdf`);
  if (!response) return new Response("We couldn't prepare this file. Please try again or contact us.", { status: 503 });

  if (!(await consumeDownload(donation))) return NextResponse.redirect(back, 303);
  return response;
}

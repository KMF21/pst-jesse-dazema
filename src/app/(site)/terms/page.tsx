import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";

export const metadata: Metadata = { title: "Donation terms" };

export default function TermsPage() {
  return (
    <LegalPage title="Donation terms" updated="30 November 2026">
      <h2>Reading is free</h2>
      <p>Every book on this website can be read in full online, free of charge.</p>

      <h2>Donations</h2>
      <ul>
        <li>Downloading a book&apos;s PDF requires a voluntary donation of any amount, from the minimum shown on the book&apos;s page.</li>
        <li>Donations support the ministry and are voluntary gifts. They are not refundable, except where a payment was taken in error.</li>
        <li>Payments are processed securely by Paystack.</li>
      </ul>

      <h2>Your download</h2>
      <ul>
        <li>After a successful donation you receive a personal download link.</li>
        <li>Each link allows up to 3 downloads within 72 hours. If you have trouble, contact us with your payment reference.</li>
      </ul>

      <h2>Copyright</h2>
      <p>
        The books remain the copyright of their authors. Your download is for your personal use. Please do not share, resell or
        republish the files. To share a book, send people the link to read it free on this website.
      </p>
    </LegalPage>
  );
}

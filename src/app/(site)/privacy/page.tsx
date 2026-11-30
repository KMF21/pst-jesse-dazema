import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="30 November 2026">
      <p>
        This website belongs to the ministry of Pst. Jesse Dazema. We respect your privacy and handle personal data in line
        with the Nigeria Data Protection Act 2023.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>Reading books online requires no account and collects no personal information.</li>
        <li>When you donate, we collect your name, email address and the amount you give, so we can confirm your payment and provide your download.</li>
        <li>When you use the contact form, we keep a copy of your name, contact details and message so we can respond.</li>
      </ul>

      <h2>Payments</h2>
      <p>
        Payments are processed by Paystack. Your card or bank details go directly to Paystack and are never seen or stored by
        this website.
      </p>

      <h2>How we use your information</h2>
      <ul>
        <li>To confirm donations and provide download links.</li>
        <li>To respond to invitations, enquiries and prayer requests.</li>
      </ul>
      <p>We do not sell or share your information with anyone for marketing.</p>

      <h2>Your rights</h2>
      <p>
        You may ask us to see, correct or delete the personal information we hold about you. Contact us using the form on the
        homepage.
      </p>
    </LegalPage>
  );
}

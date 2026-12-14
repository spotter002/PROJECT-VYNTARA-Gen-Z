import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How Vyntara collects, uses and deletes personal data under the Kenya Data Protection Act and GDPR basics.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS = [
  {
    title: "What we collect",
    body: "Name, phone, email, delivery address, order details and any files you upload for a quote. Payment receipts and references come from M-Pesa or Paystack; we never see or store your M-Pesa PIN or card number.",
  },
  {
    title: "Why we collect it",
    body: "To fulfil orders, send status updates, prepare quotes, prevent fraud and meet tax/accounting obligations. We do not sell your data or use it for third-party advertising.",
  },
  {
    title: "Who processes it",
    body: "Our database host (Neon/Supabase), Cloudinary (image hosting), Resend (transactional email), Safaricom M-Pesa and Paystack (payments) process data only to provide those services. Access is limited to authorised Vyntara staff.",
  },
  {
    title: "How long we keep it",
    body: "Order and accounting records are kept for seven years as required by Kenyan tax law. Quote enquiries are kept for 24 months. Contact messages are deleted after 12 months unless they relate to an active order.",
  },
  {
    title: "Your rights",
    body: "You can request access, correction, portability or deletion of your data, and withdraw consent for marketing at any time. Email hello@vyntara.co.ke with the subject 'Data request' or message us on WhatsApp. We respond within 30 days.",
  },
  {
    title: "Security",
    body: "Passwords for admin accounts are hashed with bcrypt (cost 12), sessions are httpOnly and short-lived, and all admin actions are audit-logged. Database connections use SSL in production. We run daily backups.",
  },
  {
    title: "Cookies",
    body: "We use only essential cookies and local storage: your cart, theme preference and admin session. There are no advertising trackers. Analytics events, if enabled, are first-party and contain no personal data.",
  },
  {
    title: "Children",
    body: "Our shop is not directed at children under 16. School kit orders must be placed by an adult representative of the school or team.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="container-x max-w-3xl pb-24 pt-8">
      <p className="label-mono text-lime">Legal</p>
      <h1 className="display mt-2 text-5xl sm:text-6xl">Privacy.</h1>
      <p className="mt-3 text-sm text-content-muted">
        Last updated 6 December 2026 · Kenya Data Protection Act 2019 & GDPR basics.
      </p>

      <div className="mt-8 space-y-7">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-lg font-bold">{section.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-content-muted">{section.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-10 rounded-chunk border border-content/15 bg-surface-soft p-5 text-sm">
        <p className="font-display font-bold">Delete my data</p>
        <p className="mt-1 text-content-muted">
          Use our{" "}
          <Link href="/contact" className="text-lime underline">contact form</Link>{" "}
          or email hello@vyntara.co.ke. We'll confirm deletion of everything we're not
          legally required to keep.
        </p>
      </div>
    </div>
  );
}

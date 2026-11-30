# Pst. Jesse Dazema — Author Website

Personal author and ministry site for Pst. Jesse Dazema (State Pastor, Living Faith Church, Taraba State) and Dcns. Lucy Dazema. Built by KMF Enterprise.

## Stack
Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Motion · Sanity (embedded Studio at `/studio`, Live Content API) · Paystack (split payment, coming next)

## Getting started
```bash
cp .env.example .env.local   # fill in the secret tokens locally — never commit them
npm install
npm run dev                  # http://localhost:3000 — Studio at /studio
```

## Sanity
- Project `hgkib95v`, dataset `production` (public content).
- Add `http://localhost:3000` (and the live domain) to the project's CORS origins with credentials allowed.
- Content types: Site settings (singleton), Authors, Books, Messages (YouTube), FAQs, Enquiries (contact-form backups).
- Until content is published, the site shows clearly labelled placeholders.

## How it works
- **Reading:** first 2–3 chapters free online (no form); preview end set per book.
- **Donations:** any amount from ₦500 via Paystack; one donation unlocks full online reading + PDF download via an emailed link.
- **Contact:** the form opens WhatsApp with the message prefilled; a backup is saved to Sanity when `SANITY_API_WRITE_TOKEN` is set.

## Checks before pushing
```bash
npm run typecheck && npm run lint && npm run build
```

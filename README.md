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
- **Reading:** every book is free to read in full at `/read/<slug>`. Pages are images streamed through `/api/pages/…` — the PDF itself is never sent to readers.
- **Donations:** any amount from ₦500 (set per book) via Paystack. After payment the donor lands on `/download/<token>`: 3 downloads within 72 hours.
- **Paystack split:** set `PAYSTACK_SUBACCOUNT_CODE` and payments go to the pastor's subaccount, which bears the fee. Until then they settle to the main account.
- **Contact:** the form opens WhatsApp with the message prefilled; a backup is saved to Sanity when `SANITY_API_WRITE_TOKEN` is set.

## One-time setup
1. Create the private dataset: `npx sanity dataset create library --visibility private`
2. Sanity → API → Tokens: create a **Viewer** token (`SANITY_API_READ_TOKEN`) and an **Editor** token (`SANITY_API_WRITE_TOKEN`).
3. Paystack → Settings → API Keys & Webhooks:
   - put the test secret key in `PAYSTACK_SECRET_KEY`
   - set the webhook URL to `https://<domain>/api/paystack/webhook`
4. Add all variables from `.env.example` to Vercel, including `NEXT_PUBLIC_SITE_URL` set to the live URL.

## Starter content
Creates site settings, both authors (bios and portraits), the three books and the FAQs from `content/starter.json`:
```bash
npm run seed            # creates anything missing; never overwrites Studio edits
npm run seed -- --dry   # preview only
npm run seed -- --force # reset the starter entries to the JSON versions
```
Until the Studio has content, the site shows the same starter content as a fallback.

## Adding a book
1. In the Studio **Content** workspace, create the book (cover, summary, highlights, donation amounts) and publish it.
2. Upload the PDF and generate the reader pages:
   ```bash
   npm run book:upload -- --file ./walking-in-faith.pdf --slug walking-in-faith --title "Walking in Faith"
   ```
   The slug must match the book's slug in the Studio. Use `--out ./preview` for a dry run that renders the pages locally without uploading.
3. The reader picks the book up within about an hour (the page cache refreshes hourly).

## Checks before pushing
```bash
npm run typecheck && npm run lint && npm run build
```

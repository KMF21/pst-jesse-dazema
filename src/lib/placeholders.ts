/**
 * Placeholder content shown until the real content is entered in Sanity.
 * Every value here is clearly a placeholder — nothing is presented as real.
 */
import type { Author, BookCard, Faq, SiteSettings } from "./types";

export const placeholderSettings: NonNullable<SiteSettings> = {
  siteTitle: "Pst. Jesse Dazema",
  heroEyebrow: "Author · Pastor · Teacher",
  heroHeading: "Words that build faith, families and leaders",
  heroText:
    "Explore the books of Pst. Jesse Dazema and Dcns. Lucy Jesse Dazema. Read every book free online, or keep the PDF with a voluntary donation.",
  stats: [
    { value: "4", label: "Books" },
    { value: "—", label: "Years in ministry" },
    { value: "3", label: "Featured messages" },
  ],
  specialPoints: [
    { icon: "book", title: "Rooted in Scripture", text: "Placeholder — the pastor's team will describe what sets these books apart." },
    { icon: "sprout", title: "Practical for daily life", text: "Placeholder — a second point about the books' value to readers." },
    { icon: "heart", title: "Written from experience", text: "Placeholder — a third point drawn from years of ministry." },
  ],
  whatsappNumber: "2348163910146",
  location: "Jalingo, Taraba State, Nigeria",
};

export const placeholderAuthors: Author[] = [
  {
    _id: "ph-jesse",
    name: "Jesse Dazema",
    honorific: "Pst.",
    role: "primary",
    tagline: "State Pastor, Living Faith Church, Taraba State",
    portraitSrc: "/images/jesse-dazema.jpg",
    shortBio:
      "Pst. Jesse Dazema serves with Living Faith Church Worldwide (Winners Chapel) in Jalingo, Taraba State, Nigeria, where he leads services including the Covenant Day of Favour and Monthly Anointing Service and the Jalingo Healing and Deliverance Crusade. A teacher of the Word with a deep burden for prayer, he is the author of devotional and prayer books including Praying Everywhere, Daily Upbeat for Living and Knowing How Prayer Works, which is also available in French. He is married to Dcns. Lucy Jesse Dazema.",
    infoGrid: [
      { label: "Church", value: "Living Faith Church (Winners Chapel)" },
      { label: "Role", value: "State Pastor, Taraba" },
      { label: "Location", value: "Jalingo, Taraba State" },
      { label: "Focus", value: "Prayer & the Word" },
    ],
    socials: [{ platform: "Facebook", url: "https://www.facebook.com/dazema.jesse/" }],
  },
  {
    _id: "ph-lucy",
    name: "Lucy Jesse Dazema",
    honorific: "Dcns.",
    role: "featured",
    tagline: "Deaconess · Author",
    portraitSrc: "/images/lucy-dazema.jpg",
    shortBio:
      "Dcns. Lucy Jesse Dazema is a minister, author and the wife of Pst. Jesse Dazema. She serves alongside him at Living Faith Church in Jalingo, Taraba State, where the congregation fondly calls her \"Mummy.\" In October 2026 she launched her book, and she continues to encourage believers through testimonies and teachings shared at church gatherings and online.",
  },
];

const ph = (n: number, title: string, topic: string, author: Author): BookCard => ({
  _id: `ph-book-${n}`,
  title,
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
  summary: "Book summary coming soon.",
  topics: [topic],
  author: { name: author.name, honorific: author.honorific, role: author.role },
});

export const placeholderBooks: BookCard[] = [
  { ...ph(1, "Praying Everywhere", "Prayer", placeholderAuthors[0]), featured: true },
  ph(2, "Daily Upbeat for Living", "Devotional", placeholderAuthors[0]),
  ph(3, "Knowing How Prayer Works", "Prayer", placeholderAuthors[0]),
  ph(4, "Book Title Coming Soon", "Faith", placeholderAuthors[1]),
];

export const placeholderFaqs: Faq[] = [
  {
    _id: "faq-1",
    question: "Can I read a book without paying?",
    answer: "Yes. Every book can be read in full, free, right here on the site — no sign-up needed.",
  },
  {
    _id: "faq-2",
    question: "How much do I need to give to download a book?",
    answer: "Whatever is on your heart — you choose the amount. Your donation supports the ministry and gives you the PDF to keep and read offline.",
  },
  {
    _id: "faq-3",
    question: "Is my payment secure?",
    answer: "Payments are processed by Paystack. Your card details never touch this website.",
  },
  {
    _id: "faq-4",
    question: "I lost my download link. What do I do?",
    answer: "After paying you land on your personal download page — bookmark it. You can download up to 3 times within 72 hours. If you run into trouble, contact us with your payment reference.",
  },
];

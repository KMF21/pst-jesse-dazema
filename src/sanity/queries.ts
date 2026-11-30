import { defineQuery } from "next-sanity";

export const SITE_SETTINGS_QUERY = defineQuery(`
  *[_id == "siteSettings"][0]{
    siteTitle, seoDescription, ogImage,
    heroEyebrow, heroHeading, heroText, themeScripture,
    stats[]{value, label},
    specialPoints[]{icon, title, text},
    whatsappNumber, email, location, youtubeChannelUrl,
    socials[]{platform, url}
  }
`);

export const BOOK_CARD_FIELDS = `
  _id, title, subtitle, "slug": slug.current, summary, topics, yearPublished, pageCount,
  isFree, featured,
  cover{asset->{_id, url, metadata{lqip, dimensions}}, alt, hotspot, crop},
  "author": author->{name, honorific, role, "slug": slug.current}
`;

export const BOOKS_QUERY = defineQuery(`
  *[_type == "book" && defined(slug.current)] | order(coalesce(order, 999) asc, yearPublished desc){
    ${BOOK_CARD_FIELDS}
  }
`);

export const AUTHORS_QUERY = defineQuery(`
  *[_type == "author"] | order(role asc){
    _id, name, honorific, role, tagline, shortBio, bio,
    "slug": slug.current,
    portrait{asset->{_id, url, metadata{lqip, dimensions}}, alt, hotspot, crop},
    signature{asset->{_id, url}},
    infoGrid[]{label, value},
    journey[]{period, title, description},
    socials[]{platform, url}
  }
`);

export const FEATURED_MESSAGES_QUERY = defineQuery(`
  *[_type == "message" && featured == true] | order(coalesce(order, 999) asc, preachedOn desc)[0...3]{
    _id, title, youtubeUrl, preachedOn, scripture, description
  }
`);

export const FAQS_QUERY = defineQuery(`
  *[_type == "faq"] | order(coalesce(order, 999) asc){ _id, question, answer }
`);

export const BOOK_QUERY = defineQuery(`
  *[_type == "book" && slug.current == $slug][0]{
    ${BOOK_CARD_FIELDS},
    language, description, highlights,
    specialPoints[]{icon, title, text},
    minimumDonation, suggestedDonation, quickAmounts,
    "relatedMessage": relatedMessage->{_id, title, youtubeUrl, preachedOn, scripture, description},
    "authorFull": author->{
      _id, name, honorific, role, tagline, shortBio, "slug": slug.current,
      portrait{asset->{_id, url, metadata{lqip, dimensions}}, alt, hotspot, crop}
    }
  }
`);

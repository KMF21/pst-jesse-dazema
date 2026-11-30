export type SanityImage = {
  asset?: { _id: string; url: string; metadata?: { lqip?: string; dimensions?: { width: number; height: number } } };
  alt?: string;
} | null;

export type SocialLink = { platform: string; url: string };
export type Stat = { value: string; label: string };
export type FeaturePoint = { icon?: string; title: string; text?: string };

export type SiteSettings = {
  siteTitle?: string;
  seoDescription?: string;
  heroEyebrow?: string;
  heroHeading?: string;
  heroText?: string;
  themeScripture?: string;
  stats?: Stat[];
  specialPoints?: FeaturePoint[];
  whatsappNumber?: string;
  email?: string;
  location?: string;
  youtubeChannelUrl?: string;
  socials?: SocialLink[];
} | null;

export type AuthorRef = { name: string; honorific?: string; role?: "primary" | "featured"; slug?: string };

export type BookCard = {
  _id: string;
  title: string;
  subtitle?: string;
  slug: string;
  summary?: string;
  topics?: string[];
  yearPublished?: number;
  pageCount?: number;
  isFree?: boolean;
  featured?: boolean;
  cover?: SanityImage;
  /** Local fallback cover (public/), used until a cover is uploaded in the Studio. */
  coverSrc?: string;
  author?: AuthorRef;
};

export type Author = AuthorRef & {
  _id: string;
  tagline?: string;
  shortBio?: string;
  bio?: unknown[];
  portrait?: SanityImage;
  /** Local fallback photo (public/images) used until a portrait is uploaded in the Studio. */
  portraitSrc?: string;
  signature?: SanityImage;
  infoGrid?: { label: string; value: string }[];
  journey?: { period?: string; title: string; description?: string }[];
  socials?: SocialLink[];
};

export type Message = {
  _id: string;
  title: string;
  youtubeUrl: string;
  preachedOn?: string;
  scripture?: string;
  description?: string;
};

export type Faq = { _id: string; question: string; answer: string };

export type BookDetail = BookCard & {
  language?: string;
  description?: unknown[];
  highlights?: string[];
  specialPoints?: FeaturePoint[];
  minimumDonation?: number;
  relatedMessage?: Message | null;
  authorFull?: Author | null;
};

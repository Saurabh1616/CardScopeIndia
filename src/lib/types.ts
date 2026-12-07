// Core domain types for CardScope India.
// Every value that is not backed by a source is `null` and rendered as "Not verified".

export type SourceTier = 1 | 2 | 3 | 4;

export interface Source {
  id: string;
  title: string;
  url: string;
  /** 1 = official bank doc/site, 2 = official partner/network, 3 = reputable publication, 4 = community */
  tier: SourceTier;
  accessed: string; // ISO date
  published?: string;
  fields: string[]; // which data fields this source backs
}

export type Network = "Visa" | "Mastercard" | "RuPay" | "Amex" | "Diners Club";

export type CardCategory =
  | "cashback"
  | "rewards"
  | "travel"
  | "shopping"
  | "fuel"
  | "lifetime-free"
  | "premium"
  | "super-premium"
  | "co-branded"
  | "entry-level"
  | "forex"
  | "lounge"
  | "dining"
  | "utility"
  | "upi";

export type Tier = "entry" | "mid" | "premium" | "super-premium";

/** Spend buckets used by the calculator, finder and recommendation engine. */
export type SpendCategory =
  | "amazon"
  | "flipkart"
  | "foodDelivery"
  | "onlineShopping"
  | "grocery"
  | "dining"
  | "travel"
  | "fuel"
  | "utilities"
  | "insurance"
  | "rent"
  | "education"
  | "upi"
  | "international"
  | "offline";

export type Verification = "verified" | "reported" | "estimate";

export interface RewardRule {
  /** Effective value back in % of spend (rupee value). null = not verified. 0 = explicitly excluded. */
  rate: number | null;
  /** Human-readable rule as the issuer states it */
  label?: string;
  capGroup?: string;
  /** Spend above this monthly amount earns `overflowRate` instead */
  spendCap?: number;
  overflowRate?: number;
  note?: string;
  verification?: Verification;
}

export interface CapGroup {
  /** Max reward value in ₹ per month (quarterly caps are converted and noted) */
  monthlyCap?: number;
  /** Dynamic cap: N × reward earned in `baseGroup` in the same month */
  multipleOfGroup?: { group: string; multiple: number };
  label: string;
}

export interface Milestone {
  /** threshold on spend */
  spend: number;
  period: "month" | "quarter" | "year";
  /** ₹ value of the benefit */
  value: number;
  label: string;
  verification?: Verification;
  /** Only spend in these categories counts toward the threshold (default: all) */
  basis?: SpendCategory[];
}

export interface Lounge {
  domesticPerYear: number | "unlimited" | null;
  internationalPerYear: number | "unlimited" | null;
  condition: string | null;
  verification?: Verification;
}

export interface CardChange {
  date: string; // effective date ISO
  title: string;
  previous?: string;
  current: string;
  impact: "negative" | "positive" | "neutral";
  sourceId: string;
  verification: Verification;
  upcoming?: boolean;
}

export interface CreditCard {
  slug: string;
  name: string;
  bankSlug: string;
  networks: Network[];
  categories: CardCategory[];
  tier: Tier;
  status: "active" | "invite-only" | "discontinued" | "not-accepting";
  officialUrl: string;
  /** Official card image you have rights to use, e.g. "/cards/<slug>.png" or an issuer media-kit URL */
  image?: string;
  summary: string;
  keyBenefits: string[];
  bestFor: string[];
  avoidIf: string[];
  fees: {
    joining: number | null;
    annual: number | null; // renewal fee, excl. GST
    firstYearNote?: string;
    lifetimeFree: boolean;
    waiverSpend: number | null; // annual spend that waives renewal fee
    waiverNote?: string;
    forexMarkup: number | null; // % excl. GST
    forexNote?: string;
    other?: { label: string; value: string }[];
  };
  eligibility: {
    minIncomeAnnual: number | null;
    incomeNote?: string;
    minAge: number | null;
    notes?: string;
  };
  rewards: {
    currency: string; // "Cashback", "Reward Points", "EDGE Miles", ...
    pointValue: number | null; // ₹ per point used for rates below (1 for cashback)
    pointValueBasis: string;
    pointValueVerification: Verification;
    rules: Partial<Record<SpendCategory, RewardRule>>;
    capGroups?: Record<string, CapGroup>;
    totalMonthlyCap?: number;
    exclusions: string[];
    expiry?: string;
    notes?: string[];
  };
  milestones: Milestone[];
  welcome: string | null;
  lounge: Lounge;
  otherBenefits: string[];
  drawbacks: string[];
  changes: CardChange[];
  sources: Source[];
  lastVerified: string;
  /** Fields we could not verify from Tier 1–3 sources */
  notVerified: string[];
  /** Fields where sources disagree – flagged for manual review */
  conflicts?: { field: string; detail: string }[];
}

export interface Bank {
  slug: string;
  name: string;
  type: "Private bank" | "Public sector bank" | "Foreign bank" | "Small finance bank" | "Card issuer" | "Fintech partner";
  website: string;
  color: string; // used for illustrative card art only
}

export type UpcomingStatus =
  | "Rumored"
  | "Reported"
  | "Officially announced"
  | "Launch date confirmed"
  | "Launched"
  | "Cancelled"
  | "Delayed";

export interface UpcomingCard {
  slug: string;
  name: string;
  bankSlug: string;
  partner?: string;
  status: UpcomingStatus;
  announced?: string;
  expectedLaunch: string; // "Launch date not announced" when unknown
  confirmedFeatures: string[];
  expectedFeatures: string[];
  sourceTitle: string;
  sourceUrl: string;
  sourceTier: SourceTier;
  lastVerified: string;
}

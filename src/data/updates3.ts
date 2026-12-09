import type { CardCategory, CardChange, CreditCard, RewardRule, Source, SpendCategory } from "@/lib/types";
import { lite, type Src } from "./catalog";

/*
 * Verification pass 3 (9 Dec 2026): r/IndianCreditCards 2026 community-pick cards,
 * plus new issuers (BOBCARD, Standard Chartered, YES Bank, Federal Bank) and Axis Burgundy Private.
 * Issuer pages/KFS are Tier 1 ("verified"); comparison sites are Tier 3 ("reported").
 */
const D = "2026-12-09";
const R = "reported" as const;
const V = "verified" as const;
type Tier = 1 | 2 | 3;
const src = (id: string, title: string, url: string, fields: string[], tier: Tier = 3): Source => ({ id, title, url, tier, accessed: D, fields });
const asSrc = (s: Source): Src => [s.id, s.title, s.url, s.fields, s.tier as Tier];
const chg = (date: string, title: string, current: string, impact: CardChange["impact"], sourceId: string, previous?: string, verification: CardChange["verification"] = R): CardChange => ({ date, title, current, previous, impact, sourceId, verification });
const drop = (list: string[], ...items: string[]) => list.filter((x) => !items.includes(x));
const cats = (c: CreditCard, add: CardCategory[] = []) => [...new Set([...c.categories, ...add])];
const rule = (rate: number, label?: string, extra: Partial<RewardRule> = {}): RewardRule => ({ rate, label, verification: R, ...extra });
const spread = (rate: number, label: string, keys: SpendCategory[]) => Object.fromEntries(keys.map((k) => [k, rule(rate, label)])) as Partial<Record<SpendCategory, RewardRule>>;
const EVERYDAY: SpendCategory[] = ["amazon", "flipkart", "onlineShopping", "grocery", "dining", "travel", "offline", "foodDelivery"];
const ONLINE: SpendCategory[] = ["amazon", "flipkart", "onlineShopping", "foodDelivery"];
const OFFLINE: SpendCategory[] = ["grocery", "dining", "offline"];

/** lite() for comparison-site data: marks the point value as reported, not verified. */
const rep = (...args: Parameters<typeof lite>) => {
  const c = lite(...args);
  return { ...c, rewards: { ...c.rewards, pointValueVerification: args[0].pointValue == null ? c.rewards.pointValueVerification : R } } as CreditCard;
};

const S = {
  // community-pick cards
  liveDeval: src("ci-live-jul26", "CardInsider — HSBC Live+ changes from 26 Jul 2026", "https://cardinsider.com/blog/hsbc-live-credit-card-devalued/", ["forex", "lounge", "exclusions"]),
  liveReview: src("ss-live", "SaveSage — HSBC Live+ review 2026", "https://savesage.club/blogs/hsbc-live-plus-credit-card-review", ["forex"]),
  travelOne: src("ce-travelone", "CardExpress — HSBC TravelOne", "https://cardexpress.in/cards/hsbc-travel-one", ["lounge", "forex", "income"]),
  travelOne2: src("mg-travelone", "Magnify — HSBC TravelOne review", "https://magnify.club/guides/hsbc-travelone-credit-card-review/", ["lounge", "forex"]),
  atlasPage: src("axis-atlas-tiers", "Axis Bank — Atlas Credit Card (tier benefits)", "https://www.axis.bank.in/cards/credit-card/axis-bank-atlas-credit-card?id=Airport", ["tier lounges", "milestones"], 1),
  atlasB1: src("b1a-atlas", "Book1a — Axis Atlas fees & key facts", "https://book1a.com/apply/axis-bank/atlas", ["forex", "milestones", "lounge"]),
  amazonBS: src("bs-amazon-pay", "Business Standard — Amazon Pay ICICI revamp", "https://www.business-standard.com/amp/finance/personal-finance/your-everyday-credit-card-just-got-better-amazon-pay-icici-bank-revamp-125091100510_1.html", ["forex"]),
  powerPage: src("idfc-power-plus", "IDFC FIRST Bank — FIRST Power+ Credit Card", "https://www.idfcfirst.bank.in/credit-card/hpcl-power-fuel-credit-card", ["fees", "waiver", "travel bonus"], 1),
  powerGuide: src("idfc-power-plus-guide", "IDFC FIRST Bank — FIRST Power+ product guide", "https://www.idfcfirst.bank.in/content/dam/idfcfirstbank/pdf/FIRST-Power-plus-Product-Guide-26th-Sept.pdf", ["Happy Coins", "fuel fee"], 1),
  powerCE: src("ce-power-plus", "CardExpress — IDFC FIRST Power+", "https://cardexpress.in/reviews/idfc-power-plus", ["fuel rate", "caps"]),
  powerB1: src("b1a-power-plus", "Book1a — IDFC HPCL Power+", "https://book1a.com/apply/idfc-first-bank/hpcl-power-plus", ["income"]),
  elitePage: src("sbi-elite-page", "SBI Card — SBI Card ELITE", "https://www.sbicard.com/en/personal/credit-cards/lifestyle/sbi-card-elite.page", ["5X categories", "point value", "waiver"], 1),
  eliteBro: src("sbi-elite-brochure", "SBI Card — ELITE e-brochure", "https://www.sbicard.com/sbi-card-en/assets/docs/pdf/personal/credit-cards/lifestyle/sbi-card-elite/E-Brochure_FINAL.pdf", ["milestones", "movies"], 1),
  eliteCA: src("ca-sbi-elite", "CardAdvisor — SBI Card ELITE review 2026", "https://cardadvisor.in/articles/sbi-card-elite-review-2026", ["forex", "lounge"]),
  eliteCE: src("ce-sbi-elite", "CardExpress — SBI Card ELITE", "https://cardexpress.in/cards/sbi-elite", ["5X cap", "lounge"]),
  octaneCA: src("ca-octane", "CardAdvisor — BPCL SBI Card OCTANE", "https://cardadvisor.in/cards/sbi-bpcl-octane", ["forex", "rates"]),
  octaneBF: src("bf-octane", "Bajaj Finserv Markets — BPCL SBI Card OCTANE", "https://www.bajajfinservmarkets.in/hi/credit-card/sbi-bpcl-octane-credit-card", ["10X cap"]),
  premierCE: src("ce-hsbc-premier", "CardExpress — HSBC Premier", "https://cardexpress.in/cards/hsbc-premier", ["fee", "earn", "lounge"]),
  premierB1: src("b1a-hsbc-premier", "Book1a — HSBC Premier", "https://book1a.com/apply/hsbc/premier", ["earn", "special-category cap"]),
  sliceMW: src("pmw-slice", "PickMyWork — slice vs super.money (2026)", "https://www.pickmywork.com/slice-vs-supermoney-credit-card-2026/", ["cashback"]),
  sliceBank: src("slice-new", "slice Small Finance Bank — slice super card", "https://slice.bank.in/what-is-new", ["headline cashback"], 1),
  tnForex: src("ci-hdfc-forex", "CardInsider — HDFC cards with low forex", "https://cardinsider.com/?p=55662", ["Tata Neu Infinity forex"]),
  oneCard: src("ca-onecard", "CardAdvisor — OneCard review 2026", "https://cardadvisor.in/articles/onecard-credit-card-review-2026", ["forex", "5X"]),
  oneCardMg: src("mg-onecard", "Magnify — OneCard review", "https://magnify.club/guides/onecard-credit-card-review/", ["base rate", "point value", "lounge"]),
  // BOBCARD
  bobKfs: src("bob-kfs", "BOBCARD — Key Fact Statement (Oct 2025)", "https://media.bobcard.co.in//media/rfnlbqkz/kfs-oct2025.pdf", ["joining fees", "first-year waivers"], 1),
  bobList: src("bob-list", "Bank of Baroda — Credit cards", "https://bankofbaroda.bank.in/digital-products/cards/credit-cards", ["card list", "benefits"], 1),
  bobCA: src("ca-bob", "CardAdvisor — Bank of Baroda credit cards", "https://cardadvisor.in/banks/bank-of-baroda-credit-cards", ["point values", "caps", "waivers"]),
  eternaPage: src("bob-eterna-page", "BOBCARD — ETERNA", "https://www.bobcard.co.in/view-cards/eterna", ["forex", "5X dining"], 1),
  eternaCA: src("ca-eterna", "CardAdvisor — BOB Eterna", "https://cardadvisor.in/cards/bob-eterna", ["fees", "lounge gate", "earn"]),
  eternaPMC: src("pmc-eterna", "PickMyCard — BOB Eterna review (Jun 2026)", "https://www.pickmycard.in/cards/bob-eterna", ["LTF offer end", "lounge gate date"]),
  eternaB1: src("b1a-eterna", "Book1a — BOB Eterna fees & key facts", "https://book1a.com/apply/bob/eterna", ["exclusions", "no international lounge"]),
  eternaSS: src("ss-eterna", "SaveSage — BOB Eterna (Mastercard)", "https://savesage.club/credit-card/bob-eterna-mastercard", ["5X cap"]),
  bobPMW: src("pmw-bob", "PickMyWork — BOB credit cards 2026", "https://www.pickmywork.com/bob-credit-cards-comparison-2026/", ["income", "Sep 2026 joining offer"]),
  tiaraPB: src("pb-bob-rupay", "Paisabazaar — BOBCARD RuPay cards", "https://www.paisabazaar.com/bobcard/rupay-credit-card/", ["Tiara earn", "forex"]),
  bobBB: src("bb-bob-fees", "BankBazaar — Bank of Baroda credit card fees", "https://www.bankbazaar.com/credit-card/bank-of-baroda-credit-card-fees.html", ["IRCTC fees"]),
  goldxKfs: src("uni-kfs-bob", "Uni — Key Fact Statement (BOBCARD GoldX)", "https://www.uni.cards/credit-card-key-facts/bobbank", ["fees", "forex"], 1),
  goldxPage: src("bob-goldx", "BOBCARD — Uni GoldX", "https://bobcard.co.in/credit-card-types/uni-goldx", ["1% gold", "LTF"], 1),
  goldxPMC: src("pmc-goldx", "PickMyCard — BOBCARD Uni GoldX review (Aug 2026)", "https://www.pickmycard.in/cards/bobcard-uni-goldx", ["international spends earn nothing"]),
  // Standard Chartered
  scList: src("sc-list", "Standard Chartered India — Credit cards", "https://sc.com/in/credit-cards", ["card list"], 1),
  scUlt: src("sc-ultimate", "Standard Chartered — Ultimate Credit Card", "https://www.sc.com/in/credit-cards/ultimate-card", ["earn", "point value", "forex", "lounge"], 1),
  scUltCA: src("ca-sc-ultimate", "CardAdvisor — SC Ultimate review 2026", "https://cardadvisor.in/articles/standard-chartered-ultimate-credit-card-review-2026", ["fee", "welcome"]),
  scSmart: src("sc-smart", "Standard Chartered — Smart Credit Card", "https://www.sc.com/in/credit-cards/smart-credit-card", ["fees", "waiver", "cashback"], 1),
  scSmartFaq: src("sc-smart-faq", "Standard Chartered — Smart card FAQs", "https://sc.com/in/credit-cards/smart-card-faqs", ["caps"], 1),
  scEmt: src("sc-emt", "Standard Chartered — EaseMyTrip Credit Card", "https://sc.com/in/credit-cards/easemytrip-credit-card", ["lounge", "10X"], 1),
  scEmtFaq: src("sc-emt-faq", "Standard Chartered — EaseMyTrip card FAQs", "https://sc.com/in/credit-cards/easemytrip-card-faqs", ["fees"], 1),
  scEmtCA: src("ca-sc-emt", "CardAdvisor — SC EaseMyTrip", "https://cardadvisor.in/cards/sc-easemytrip", ["base rate"]),
  scBB: src("bb-sc", "BankBazaar — Standard Chartered credit cards", "https://www.bankbazaar.com/standard-chartered-credit-card.html", ["Rewards card"]),
  // YES Bank
  yesCA: src("ca-yes", "CardAdvisor — YES Bank credit cards", "https://cardadvisor.in/banks/yes-bank-credit-cards", ["Marquee", "RESERV"]),
  marqueeCA: src("ca-marquee", "CardAdvisor — YES Bank Marquee", "https://cardadvisor.in/cards/yes-marquee", ["earn", "fee", "waiver"]),
  yesTB: src("tb-yes-lounge", "Trade Brains — YES Bank cards with lounge access (2026)", "https://tradebrains.in/money/5-best-yes-bank-credit-cards-that-offer-airport-lounge-access-in-2026/", ["lounge", "fees"]),
  yesTB2: src("tb-yes-fees", "Trade Brains — YES Bank cards (fees)", "https://tradebrains.in/money/?p=3691", ["Marquee joining fee", "Elite+ fees"]),
  reservCA: src("ca-reserv", "CardAdvisor — YES RESERV review 2026", "https://cardadvisor.in/articles/yes-first-exclusive-reserv-review-2026", ["forex", "lounge", "rename"]),
  eliteYesCA: src("ca-yes-elite", "CardAdvisor — YES Bank Elite+", "https://cardadvisor.in/cards/yes-elite-plus", ["fee", "rate", "income"]),
  yesKiwi: src("kiwi-yes", "Kiwi blog — YES Bank credit cards 2026", "https://gokiwi.in/blog/?p=663", ["Elite+ earn", "lounge"]),
  aceCA: src("ca-yes-ace", "CardAdvisor — YES Bank Ace", "https://cardadvisor.in/cards/yes-ace", ["fee", "rate", "income"]),
  popCA: src("ca-pop", "CardAdvisor — YES Bank POP-CLUB", "https://cardadvisor.in/cards/pop-club", ["fee", "waiver"]),
  popKiwi: src("kiwi-pop", "Kiwi blog — YES Bank POP Club review", "https://gokiwi.in/blog/yes-bank-pop-club-credit-card", ["POPcoins earn"]),
  // Federal Bank
  fedKfs: src("fed-kfs", "Federal Bank — Key Fact Statement", "https://www.federal.bank.in/key-fact-statement-new", ["fees"], 1),
  fedKfs2: src("fed-kfs-forex", "Federal Bank — KFS (forex markup)", "https://www.federal.bank.in/-/credit-cards-general-terms-and-conditions-1", ["forex"], 1),
  fedCA: src("ca-federal", "CardAdvisor — Federal Bank credit cards", "https://cardadvisor.in/banks/federal-bank-credit-cards", ["point value", "lounge gates"]),
  celestaCA: src("ca-celesta", "CardAdvisor — Federal Celesta", "https://cardadvisor.in/cards/federal-celesta", ["earn"]),
  // Axis Burgundy Private
  bpPage: src("axis-bp", "Axis Bank — Burgundy Private credit card", "https://axisbank.com/burgundyprivate/creditcard", ["fee"], 1),
  bpTnc: src("axis-bp-tnc", "Axis Bank — Burgundy Private rewards T&C", "https://axisbank.com/docs/default-source/default-document-library/bp-rewards-program-tnc.pdf", ["base earn"], 1),
  bpCA: src("ca-burgundy", "CardAdvisor — Axis Burgundy Private", "https://cardadvisor.in/cards/axis-burgundy-private", ["eligibility", "welcome", "memberships"]),
  bpPB: src("pb-burgundy", "Paisabazaar — Axis Burgundy Private", "https://www.paisabazaar.com/axis-bank/burgundy-private-credit-card/", ["reward rate"]),
  bpSS: src("ss-burgundy", "SaveSage — Axis Burgundy Private", "https://savesage.club/credit-card/axis-burgundy-private", ["rent earn", "forex"]),
};

export const patches3: Record<string, (c: CreditCard) => CreditCard> = {
  "hsbc-live-plus": (c) => ({
    ...c,
    fees: { ...c.fees, forexMarkup: 1.99 },
    rewards: { ...c.rewards, rules: { ...c.rewards.rules, international: { rate: 0, label: "No cashback on international spends from 26 Jul 2026" } } },
    lounge: { domesticPerYear: 2, internationalPerYear: 0, condition: "2 domestic visits per calendar year, max 1 every six months (from 26 Jul 2026)", verification: R },
    changes: [...c.changes, chg("2026-07-26", "Forex cut, lounge and international cashback reduced", "1.99% forex; 2 domestic lounge visits a year; no 1.5% cashback abroad", "neutral", "ci-live-jul26", "3.5% forex; 4 lounge visits; 1.5% international cashback")],
    sources: [...c.sources, S.liveDeval, S.liveReview],
    notVerified: drop(c.notVerified, "Forex markup", "Lounge count"),
  }),
  "hsbc-travelone": (c) => ({
    ...c,
    fees: { ...c.fees, forexMarkup: 3.5 },
    lounge: { domesticPerYear: 6, internationalPerYear: 4, condition: "Domestic visits at participating lounges; guests chargeable", verification: R },
    eligibility: { ...c.eligibility, minIncomeAnnual: c.eligibility.minIncomeAnnual ?? 600000 },
    drawbacks: [...new Set([...c.drawbacks, "3.5% forex markup despite the travel positioning"])],
    sources: [...c.sources, S.travelOne, S.travelOne2],
    notVerified: drop(c.notVerified, "Forex markup", "Lounge entitlement", "Income eligibility"),
  }),
  "axis-atlas": (c) => ({
    ...c,
    fees: { ...c.fees, forexMarkup: 3.5 },
    lounge: { domesticPerYear: 8, internationalPerYear: 4, condition: "Silver tier. Gold (₹7.5 lakh): 12 + 6. Platinum (₹15 lakh): 18 + 12.", verification: V },
    milestones: [
      { spend: 300000, period: "year", value: 2500, label: "2,500 EDGE Miles at ₹3 lakh", verification: R },
      { spend: 750000, period: "year", value: 2500, label: "+2,500 EDGE Miles at ₹7.5 lakh", verification: R },
      { spend: 1500000, period: "year", value: 5000, label: "+5,000 EDGE Miles at ₹15 lakh", verification: R },
    ],
    sources: [...c.sources, S.atlasPage, S.atlasB1],
    notVerified: drop(c.notVerified, "Lounge visit counts and spend conditions", "Forex markup", "Current milestone grid"),
  }),
  "amazon-pay-icici": (c) => ({
    ...c,
    fees: { ...c.fees, forexMarkup: 1.99 },
    changes: [...c.changes, chg("2025-10-11", "Forex markup cut", "1.99%", "positive", "bs-amazon-pay", "3.5%")],
    sources: [...c.sources, S.amazonBS],
  }),
  "idfc-first-power-plus": (c) => ({
    ...c, networks: ["RuPay"],
    summary: "HPCL fuel card: ~5% back as points on HPCL fuel plus 1.5% Happy Coins via HP Pay (up to ~6.5%), 3X points on UPI and other retail. ₹499 a year, reversed at ₹1.5 lakh (reported caps).",
    fees: { ...c.fees, joining: 499, annual: 499, waiverSpend: 150000, waiverNote: "Reversed on ₹1.5 lakh annual spend (IDFC FIRST)." },
    eligibility: { ...c.eligibility, minIncomeAnnual: 300000 },
    rewards: {
      ...c.rewards, pointValue: 0.25, pointValueBasis: "IDFC FIRST reward point ≈ ₹0.25 (reported).", pointValueVerification: R,
      rules: { fuel: rule(5, "~5% on HPCL fuel (+1.5% Happy Coins via HP Pay, not modelled)", { capGroup: "fuel", note: "Assumes HPCL pumps." }), upi: rule(0.5, "3X per ₹150"), ...spread(0.5, "3X per ₹150", EVERYDAY) },
      capGroups: { fuel: { monthlyCap: 600, label: "HPCL fuel: ~₹600 / month (reported)" } },
    },
    changes: [...c.changes, chg("2026-06-18", "Bonus points on app travel bookings added", "~26.67% bonus on hotels, ~13.33% on flights via the IDFC FIRST app", "positive", "idfc-power-plus", undefined, V)],
    sources: [...c.sources, S.powerPage, S.powerGuide, S.powerCE, S.powerB1],
    notVerified: drop(c.notVerified, "Category reward rates", "Annual fee", "Income eligibility"),
  }),
  "sbi-card-elite": (c) => ({
    ...c,
    summary: "₹4,999 SBI premium card: 5X (2.5%) on dining, groceries and departmental stores, 1.99% forex, 8 domestic + 6 international lounge visits, free movie tickets worth ₹6,000 a year and up to 50,000 bonus points on milestones.",
    keyBenefits: ["₹5,000 welcome e-gift voucher", "2 movie tickets (up to ₹250 each) every month — ₹6,000 a year", "5X Reward Points on dining, departmental stores and grocery", "Up to 50,000 bonus Reward Points (₹12,500) on ₹3L / ₹4L / ₹5L / ₹8L annual spend", "1.99% forex markup"],
    fees: { ...c.fees, forexMarkup: 1.99 },
    lounge: { domesticPerYear: 8, internationalPerYear: 6, condition: "2 domestic per quarter; 6 international via Priority Pass", verification: R },
    rewards: {
      ...c.rewards, pointValue: 0.25, pointValueBasis: "4 Reward Points = ₹1 (SBI Card).", pointValueVerification: V,
      rules: { dining: { rate: 2.5, label: "5X (10 RP / ₹100)", capGroup: "fivex", verification: V }, grocery: { rate: 2.5, label: "5X (10 RP / ₹100)", capGroup: "fivex", verification: V }, ...spread(0.5, "2 RP / ₹100", ["amazon", "flipkart", "onlineShopping", "travel", "offline", "foodDelivery", "international"]), fuel: { rate: 0, label: "No points on fuel" } },
      capGroups: { fivex: { monthlyCap: 2500, label: "5X: 10,000 RP / month (₹2,500) — reported" } },
    },
    milestones: [
      { spend: 300000, period: "year", value: 2500, label: "10,000 bonus RP at ₹3 lakh", verification: V },
      { spend: 400000, period: "year", value: 2500, label: "+10,000 bonus RP at ₹4 lakh", verification: V },
      { spend: 500000, period: "year", value: 3750, label: "+15,000 bonus RP at ₹5 lakh", verification: V },
      { spend: 800000, period: "year", value: 3750, label: "+15,000 bonus RP at ₹8 lakh", verification: V },
    ],
    categories: cats(c, ["dining", "forex"]),
    sources: [...c.sources, S.elitePage, S.eliteBro, S.eliteCA, S.eliteCE],
    notVerified: drop(c.notVerified, "Category reward rates", "Forex markup", "Lounge access"),
  }),
  "sbi-bpcl-octane": (c) => ({
    ...c,
    fees: { ...c.fees, forexMarkup: 3.5 },
    rewards: { ...c.rewards, capGroups: { ...c.rewards.capGroups, tenx: { monthlyCap: 1875, label: "10 RP categories: 7,500 RP / month (₹1,875) — reported" } }, rules: Object.fromEntries(Object.entries(c.rewards.rules).map(([k, r]) => [k, r && (k === "dining" || k === "grocery") ? { ...r, capGroup: "tenx" } : r])) },
    sources: [...c.sources, S.octaneCA, S.octaneBF],
    notVerified: drop(c.notVerified, "Forex markup", "Caps on 10 RP categories"),
  }),
  "hsbc-premier": (c) => ({
    ...c,
    summary: "Free for HSBC Premier banking customers (₹20,000 fee otherwise): 3 points per ₹100 on everything with 1:1 airline/hotel transfers, 0.99% forex, unlimited lounges. Rent and other special categories share ₹1 lakh of reward-eligible spend a month (reported).",
    fees: { ...c.fees, joining: 0, annual: 20000, waiverSpend: null, waiverNote: "Waived while HSBC Premier status is maintained (₹40L+ balances or ₹3L+/month salary credit, reported)." },
    lounge: { domesticPerYear: "unlimited", internationalPerYear: "unlimited", condition: "Primary and add-on; 8 international guest visits on the primary card", verification: R },
    rewards: {
      ...c.rewards, currency: "Reward Points", pointValue: 1, pointValueBasis: "1:1 transfers to most airline and hotel partners, valued at ₹1 (reported).", pointValueVerification: R,
      rules: { ...spread(3, "3 RP / ₹100", [...EVERYDAY, "international"]), utilities: rule(3, "3 RP / ₹100", { capGroup: "special" }), insurance: rule(3, "3 RP / ₹100", { capGroup: "special" }), rent: rule(3, "3 RP / ₹100", { capGroup: "special" }), education: rule(3, "3 RP / ₹100", { capGroup: "special" }) },
      capGroups: { special: { monthlyCap: 3000, label: "Special categories: ₹1 lakh eligible spend / month (₹3,000)" } },
    },
    eligibility: { ...c.eligibility, notes: "HSBC Premier banking relationship required." },
    categories: cats(c, ["forex"]),
    status: "invite-only",
    sources: [...c.sources, S.premierCE, S.premierB1],
    notVerified: drop(c.notVerified, "Category reward rates", "Annual fee"),
  }),
  "slice-upi": (c) => ({
    ...c,
    rewards: { ...c.rewards, pointValue: 1, pointValueBasis: "Cashback (slice 'monies').", pointValueVerification: R, rules: { upi: rule(1, "~1% realised (headline 'up to 3%')"), offline: rule(1, "~1% realised"), grocery: rule(1, "~1% realised"), dining: rule(1, "~1% realised") } },
    conflicts: [...(c.conflicts ?? []), { field: "Cashback rate", detail: "slice advertises 'up to 3%'; PickMyWork reports a 2% base on tap & scan; earlier reviews report ~1% realised. Using 1% (conservative)." }],
    sources: [...c.sources, S.sliceBank, S.sliceMW],
    notVerified: drop(c.notVerified, "Category reward rates"),
  }),
  "hdfc-tata-neu-infinity": (c) => ({ ...c, fees: { ...c.fees, forexMarkup: 2 }, sources: [...c.sources, S.tnForex], notVerified: drop(c.notVerified, "Forex markup") }),
  onecard: (c) => ({
    ...c,
    summary: "Lifetime-free metal card run entirely from the OneCard app: 5X points on your top two spend categories each month, 1% forex markup, no lounge access. Base earn is about 0.2% (reported).",
    fees: { ...c.fees, forexMarkup: 1 },
    lounge: { domesticPerYear: 0, internationalPerYear: 0, condition: "No lounge access", verification: R },
    rewards: { ...c.rewards, pointValue: 0.1, pointValueBasis: "≈ ₹0.10 per point (1 RP per ₹50 ≈ 0.2%), reported.", pointValueVerification: R, rules: spread(0.2, "1 RP / ₹50 (5X on top-2 categories not modelled)", EVERYDAY) },
    categories: cats(c, ["forex"]),
    sources: [...c.sources, S.oneCard, S.oneCardMg],
    notVerified: drop(c.notVerified, "Category reward rates", "Forex markup", "Lounge access"),
  }),
};

const bob = "bob";
const sc = "standard-chartered";
export const newCards3: CreditCard[] = [
  // ───── BOBCARD (Bank of Baroda) ─────
  rep({
    slug: "bob-eterna", name: "BOBCARD ETERNA Credit Card", bank: bob, networks: ["Visa", "Mastercard", "RuPay"], cats: ["rewards", "lounge", "dining", "travel", "premium"], tier: "premium",
    url: "https://www.bobcard.co.in/view-cards/eterna",
    summary: "15 points per ₹100 (~3.75%) on online, travel, dining and movies, unlimited domestic lounges (₹75,000 previous-quarter spend), 2% forex and buy-one-get-one movie tickets. ₹2,499, waived at ₹2.5 lakh.",
    benefits: ["15 RP per ₹100 (~3.75%) on online shopping, travel, dining and movies — up to 5,000 accelerated RP per cycle", "Unlimited domestic lounge access on ₹75,000 previous-quarter spend", "Buy-one-get-one movie tickets via District (up to ₹250/month)", "2% forex markup", "FITPASS Pro membership"],
    annual: 2499, waiver: 250000, waiverNote: "Joining fee waived on ₹25,000 spend in 60 days (KFS); annual fee waived at ₹2.5 lakh (reported).", forex: 2, income: 1200000,
    lounge: { domesticPerYear: "unlimited", internationalPerYear: 0, condition: "Unlimited domestic on ₹75,000 spend in the previous quarter; no international lounge", verification: R },
    currency: "Reward Points", pointValue: 0.25, pointBasis: "≈ ₹0.25 per point (reported).",
    rules: { ...Object.fromEntries((["amazon", "flipkart", "onlineShopping", "foodDelivery", "travel", "dining"] as SpendCategory[]).map((k) => [k, rule(3.75, "15 RP / ₹100", { capGroup: "fivex" })])), grocery: rule(0.75, "3 RP / ₹100"), offline: rule(0.75, "3 RP / ₹100"), fuel: rule(0, "Excluded"), rent: rule(0, "Excluded"), utilities: rule(0, "Excluded"), insurance: rule(0, "Excluded") },
    capGroups: { fivex: { monthlyCap: 1250, label: "5X categories: 5,000 RP / cycle (₹1,250)" } },
    changes: [chg("2026-07-15", "Lounge spend gate raised", "₹75,000 previous-quarter spend", "negative", "ca-eterna", "₹40,000"), chg("2026-06-30", "Lifetime-free offer ended", "₹2,499 + GST fee applies", "negative", "pmc-eterna")],
    drawbacks: ["No international lounge access", "Accelerated points capped at 5,000 per cycle", "Fuel, rent, wallet, utilities and insurance earn nothing"],
    sources: [asSrc(S.eternaPage), asSrc(S.bobKfs), asSrc(S.eternaCA), asSrc(S.eternaPMC), asSrc(S.eternaB1), asSrc(S.eternaSS), asSrc(S.bobPMW)],
  }),
  rep({ slug: "bob-tiara", name: "BOBCARD TIARA Credit Card", bank: bob, networks: ["Visa", "RuPay"], cats: ["rewards", "lounge", "travel", "premium"], tier: "premium", url: S.bobList.url, summary: "Women-focused premium card: unlimited domestic lounges, memberships (Flipkart, Amazon Prime, Swiggy One and more), 15 RP per ₹100 on travel, dining and international, 2% forex. ₹2,499.", benefits: ["Unlimited domestic airport lounge access", "Memberships incl. Amazon Prime, Swiggy One, BigBasket", "15 RP per ₹100 on travel, dining and international spends", "2% forex markup"], annual: 2499, forex: 2, lounge: { domesticPerYear: "unlimited", internationalPerYear: null, condition: "Spend condition not verified", verification: R }, pointValue: 0.25, pointBasis: "≈ ₹0.25 per point (reported).", rules: { travel: rule(3.75, "15 RP / ₹100", { capGroup: "fivex" }), dining: rule(3.75, "15 RP / ₹100", { capGroup: "fivex" }), international: rule(3.75, "15 RP / ₹100", { capGroup: "fivex" }) }, capGroups: { fivex: { monthlyCap: 1250, label: "Accelerated: ~5,000 RP / cycle (₹1,250), shared cap reported" } }, sources: [asSrc(S.bobList), asSrc(S.bobKfs), asSrc(S.tiaraPB), asSrc(S.bobCA)] }),
  rep({ slug: "bob-premier", name: "BOBCARD PREMIER Credit Card", bank: bob, networks: ["Visa", "RuPay"], cats: ["travel", "rewards"], tier: "mid", url: S.bobList.url, summary: "Mid-range BOBCARD travel card at ₹1,000 (joining waived on ₹10,000 in 60 days); 5X points capped at 2,000 a month.", benefits: ["5X Reward Points on select categories (capped at 2,000 RP / month)", "1% fuel surcharge waiver"], annual: 1000, income: 720000, pointValue: 0.25, pointBasis: "≈ ₹0.25 per point (reported).", sources: [asSrc(S.bobKfs), asSrc(S.bobList), asSrc(S.bobCA), asSrc(S.bobPMW)] }),
  rep({ slug: "bob-select", name: "BOBCARD SELECT Credit Card", bank: bob, networks: ["Visa", "RuPay"], cats: ["shopping", "rewards", "upi"], tier: "entry", url: S.bobList.url, summary: "Online-shopping card: 10 RP per ₹100 on online shopping and departmental stores. ₹700 joining (waived on ₹7,500 in 60 days).", benefits: ["10 Reward Points per ₹100 on online shopping and departmental stores", "RuPay variant works on UPI"], joining: 700, annual: 750, pointValue: 0.2, pointBasis: "≈ ₹0.20 per point on Select (reported).", rules: spread(2, "10 RP / ₹100", ["amazon", "flipkart", "onlineShopping"]), sources: [asSrc(S.bobKfs), asSrc(S.bobList), asSrc(S.bobCA), asSrc(S.bobBB)] }),
  rep({ slug: "bob-easy", name: "BOBCARD EASY Credit Card", bank: bob, networks: ["Visa", "RuPay"], cats: ["entry-level", "upi", "rewards"], tier: "entry", url: S.bobList.url, summary: "Entry BOBCARD for everyday shopping at ₹500 (joining waived on ₹6,000 in 60 days; renewal waived at ₹35,000, reported).", benefits: ["Bonus points on movies, groceries and departmental stores", "RuPay variant works on UPI"], annual: 500, waiver: 35000, pointValue: 0.2, pointBasis: "≈ ₹0.20 per point on Easy (reported).", sources: [asSrc(S.bobKfs), asSrc(S.bobList), asSrc(S.bobCA)] }),
  rep({ slug: "bob-irctc", name: "IRCTC BOBCARD", bank: bob, networks: ["RuPay"], cats: ["co-branded", "travel"], tier: "entry", url: "https://bankofbaroda.in/master-credit-card.htm", summary: "Rail co-brand: up to 40 RP per ₹100 on IRCTC train bookings. ₹500 joining, ₹350 annual (reported).", benefits: ["Up to 40 RP per ₹100 on IRCTC website and app bookings", "1% transaction charge waiver on IRCTC bookings"], joining: 500, annual: 350, sources: [asSrc(S.bobList), asSrc(S.bobBB), asSrc(S.bobCA)] }),
  rep({ slug: "uni-goldx", name: "BOBCARD Uni GoldX Credit Card", bank: bob, networks: ["RuPay"], cats: ["lifetime-free", "upi", "forex", "cashback"], tier: "entry", url: "https://bobcard.co.in/credit-card-types/uni-goldx", summary: "Lifetime-free RuPay card from the Uni app: 1% back as 24K digital gold on eligible spends including UPI, and zero forex markup. International spends don't earn.", benefits: ["1% back as 24K digital gold on eligible spends, including UPI scan & pay", "0% forex markup", "Up to 5% on Uni Store vouchers", "Lifetime free"], ltf: true, forex: 0, lounge: { domesticPerYear: 0, internationalPerYear: 0, condition: "No lounge access", verification: R }, currency: "Digital gold", pointValue: 1, pointBasis: "Rewards credited as digital gold, valued at 1% of spend.", rules: { ...spread(1, "1% as gold", EVERYDAY), upi: rule(1, "1% as gold"), utilities: rule(1, "1% as gold"), insurance: rule(1, "1% as gold"), international: rule(0, "International spends earn nothing (reported)") }, sources: [asSrc(S.goldxKfs), asSrc(S.goldxPage), asSrc(S.goldxPMC)] }),

  // ───── Standard Chartered ─────
  rep({ slug: "sc-ultimate", name: "Standard Chartered Ultimate Credit Card", bank: sc, networks: ["Mastercard"], cats: ["premium", "rewards", "forex", "lounge"], tier: "premium", url: "https://www.sc.com/in/credit-cards/ultimate-card", summary: "Flat 3.33% everywhere (5 points per ₹150, 1 point = ₹1), including utilities and insurance; 2% forex, 5% back at duty-free, 4 domestic lounges a quarter. ₹5,000 fee with no spend waiver.", benefits: ["5 RP per ₹150 on all spends, 1 RP = ₹1 (3.33%)", "5% cashback on duty-free spends (capped ₹1,000 per cycle, reported)", "2% forex markup", "4 domestic lounge visits per quarter + Priority Pass", "6,000 RP welcome on joining fee"], annual: 5000, waiverNote: "No spend-based waiver.", forex: 2, lounge: { domesticPerYear: 16, internationalPerYear: null, condition: "4 domestic per quarter (Visa/Mastercard programme); international via Priority Pass", verification: V }, welcome: "6,000 Reward Points (≈ ₹6,000) on payment of the joining fee (reported).", currency: "Reward Points", pointValue: 1, pointBasis: "1 Reward Point = ₹1 (Standard Chartered).", rules: { ...Object.fromEntries([...EVERYDAY, "international"].map((k) => [k, { rate: 3.33, label: "5 RP / ₹150", verification: V }])), utilities: rule(3.33, "5 RP / ₹150"), insurance: rule(3.33, "5 RP / ₹150"), education: rule(3.33, "5 RP / ₹150") }, sources: [asSrc(S.scUlt), asSrc(S.scList), asSrc(S.scUltCA)] }),
  rep({ slug: "sc-smart", name: "Standard Chartered Smart Credit Card", bank: sc, networks: ["Visa"], cats: ["cashback", "entry-level"], tier: "entry", url: "https://www.sc.com/in/credit-cards/smart-credit-card", summary: "Simple cashback: 2% on any online spend (up to ₹1,000 a month) and 1% offline (up to ₹500). ₹499, reversed at ₹1.2 lakh.", benefits: ["2% cashback on online spends, up to ₹1,000 / month", "1% cashback on other spends, up to ₹500 / month", "No cashback on fuel"], annual: 499, waiver: 120000, currency: "Cashback", pointValue: 1, pointBasis: "Cashback.", rules: { ...Object.fromEntries(ONLINE.map((k) => [k, { rate: 2, capGroup: "online", verification: V }])), ...Object.fromEntries([...OFFLINE, "travel"].map((k) => [k, { rate: 1, capGroup: "offline", verification: V }])), fuel: { rate: 0, label: "Excluded" } }, capGroups: { online: { monthlyCap: 1000, label: "Online: ₹1,000 / month" }, offline: { monthlyCap: 500, label: "Offline: ₹500 / month" } }, sources: [asSrc(S.scSmart), asSrc(S.scSmartFaq)] }),
  rep({ slug: "sc-easemytrip", name: "Standard Chartered EaseMyTrip Credit Card", bank: sc, networks: ["Visa"], cats: ["co-branded", "travel"], tier: "entry", url: "https://sc.com/in/credit-cards/easemytrip-credit-card", summary: "₹350 travel co-brand: 20% off hotels and 10% off flights on EaseMyTrip, 10X points at standalone airline/hotel sites, 2 domestic lounge visits a year.", benefits: ["Flat 20% off hotels and 10% off flights on EaseMyTrip (instant discount)", "10X rewards at standalone hotel and airline websites/apps", "2 domestic lounge visits per calendar year (international discontinued Oct 2024)"], annual: 350, lounge: { domesticPerYear: 2, internationalPerYear: 0, condition: "International lounge access discontinued from 15 Oct 2024", verification: V }, sources: [asSrc(S.scEmt), asSrc(S.scEmtFaq), asSrc(S.scEmtCA)] }),
  rep({ slug: "sc-rewards", name: "Standard Chartered Rewards Credit Card", bank: sc, cats: ["rewards", "entry-level"], tier: "entry", url: S.scList.url, summary: "4 points per ₹150 on retail spends, plus 4 bonus points per ₹150 above ₹20,000 a month; 1 domestic lounge visit a quarter. ₹1,000 fee (reported).", benefits: ["4 RP per ₹150 on retail spends (except government, insurance, fuel)", "Extra 4 RP per ₹150 on monthly spends over ₹20,000", "1 domestic lounge visit per quarter"], annual: 1000, lounge: { domesticPerYear: 4, internationalPerYear: 0, condition: "1 per quarter", verification: R }, sources: [asSrc(S.scList), asSrc(S.scBB)] }),

  // ───── YES Bank ─────
  rep({ slug: "yes-marquee", name: "YES Bank MARQUEE Credit Card", bank: "yes", networks: ["Mastercard"], cats: ["super-premium", "rewards", "forex", "lounge"], tier: "super-premium", url: "https://www.yes.bank.in", summary: "YES Bank's top card: 36 points per ₹200 online (~4.5%) and 18 offline (~2.25%) when redeemed for travel, 1% forex, 6 domestic lounges a quarter and unlimited international.", benefits: ["36 RP per ₹200 online, 18 RP per ₹200 offline", "1% forex markup", "6 domestic lounge visits per quarter + unlimited international", "Points valid 36 months"], joining: 9999, annual: 4999, waiver: 1000000, forex: 1, lounge: { domesticPerYear: 24, internationalPerYear: "unlimited", condition: "6 domestic per quarter", verification: R }, pointValue: 0.25, pointBasis: "₹0.25 per point on travel redemption (reported).", rules: { ...spread(4.5, "36 RP / ₹200", ONLINE), ...spread(2.25, "18 RP / ₹200", [...OFFLINE, "travel"]) }, sources: [asSrc(S.marqueeCA), asSrc(S.yesCA), asSrc(S.yesTB), asSrc(S.yesTB2)] }),
  rep({ slug: "yes-reserv", name: "YES Bank RESERV Credit Card", bank: "yes", networks: ["Mastercard"], cats: ["rewards", "forex", "lounge", "premium"], tier: "premium", url: "https://www.yes.bank.in", summary: "Formerly YES First Exclusive: ₹2,499 (waived at ₹3 lakh), 24 RP per ₹200 (~3%) on selected online categories, 1.75% forex, 3 domestic lounges a quarter + 6 international a year.", benefits: ["24 RP per ₹200 on selected online categories (~3%)", "1.75% forex markup", "3 domestic lounge visits per quarter + 6 international per year", "8,000 bonus RP on renewal fee payment"], annual: 2499, waiver: 300000, forex: 1.75, lounge: { domesticPerYear: 12, internationalPerYear: 6, condition: "Domestic access is spend-linked (reported)", verification: R }, pointValue: 0.25, pointBasis: "≈ ₹0.25 per point (reported).", rules: spread(3, "24 RP / ₹200 (selected online categories)", ["amazon", "flipkart", "onlineShopping"]), changes: [chg("2026-06-01", "Rebranded from YES First Exclusive; fee and benefits cut", "₹2,499 fee, 1.75% forex, spend-linked lounges", "negative", "ca-reserv", "~₹10,000 fee, zero forex, unlimited lounges")], sources: [asSrc(S.reservCA), asSrc(S.yesCA), asSrc(S.yesTB)] }),
  rep({ slug: "yes-elite-plus", name: "YES Bank ELITE+ Credit Card", bank: "yes", networks: ["Mastercard"], cats: ["rewards", "lounge"], tier: "mid", url: "https://www.yes.bank.in", summary: "₹999 (waived at ₹2 lakh): 12 RP per ₹200 online and 6 offline, with spend-linked domestic lounges and international visits.", benefits: ["12 RP per ₹200 online, 6 RP per ₹200 offline", "3 domestic lounge visits per quarter on ₹50,000 previous-quarter spend", "International lounge visits via Priority Pass"], annual: 999, waiver: 200000, income: 480000, lounge: { domesticPerYear: 12, internationalPerYear: 2, condition: "Domestic needs ₹50,000 previous-quarter spend", verification: R }, pointValue: 0.2, pointBasis: "≈ ₹0.20 per point (CardAdvisor: 0.6%–1.2%).", rules: { ...spread(1.2, "12 RP / ₹200", ONLINE), ...spread(0.6, "6 RP / ₹200", OFFLINE), insurance: rule(0, "No points (2026 change)") }, sources: [asSrc(S.eliteYesCA), asSrc(S.yesKiwi)] }),
  rep({ slug: "yes-ace", name: "YES Bank ACE Credit Card", bank: "yes", networks: ["Visa"], cats: ["rewards", "entry-level", "shopping"], tier: "entry", url: "https://www.yes.bank.in", summary: "Low-commitment points card: 8 RP per ₹200 on online shopping (~0.8%). ₹499, waived at ₹50,000.", benefits: ["8 RP per ₹200 on online shopping", "No points on rent, fuel, UPI, wallet or government payments"], annual: 499, waiver: 50000, income: 300000, pointValue: 0.2, pointBasis: "≈ ₹0.20 per point (reported).", rules: { ...spread(0.8, "8 RP / ₹200", ONLINE), ...spread(0.4, "≈4 RP / ₹200", OFFLINE), upi: rule(0, "Excluded"), rent: rule(0, "Excluded"), fuel: rule(0, "Excluded") }, sources: [asSrc(S.aceCA)] }),
  rep({ slug: "yes-pop-club", name: "YES Bank POP-CLUB Credit Card", bank: "yes", networks: ["RuPay"], cats: ["upi", "shopping", "entry-level"], tier: "entry", url: "https://www.yes.bank.in", summary: "App-first RuPay card earning POPcoins: 10 per ₹100 online and 7 per ₹100 on UPI through the POP app. POPcoins redeem only inside POP.", benefits: ["10 POPcoins per ₹100 on online shopping", "7 POPcoins per ₹100 on UPI via the POP app", "Only for new YES Bank cardholders"], annual: 399, waiver: 150000, currency: "POPcoins", sources: [asSrc(S.popCA), asSrc(S.popKiwi)] }),

  // ───── Federal Bank ─────
  rep({ slug: "federal-celesta", name: "Federal Bank Celesta Credit Card", bank: "federal", networks: ["Visa"], cats: ["lifetime-free", "forex", "lounge", "travel"], tier: "premium", url: "https://www.federal.bank.in", summary: "Federal's top own card, now lifetime free: 2% forex, 3 RP per ₹100 on travel and international, 2 on dining; 2 domestic lounge visits a quarter on ₹60,000 spend.", benefits: ["Lifetime free (for customers onboarded from 3 Apr 2023)", "2% forex markup", "3 RP per ₹100 on travel and international, 2 RP on dining", "2 domestic lounge visits next quarter on ₹60,000 quarterly spend"], ltf: true, forex: 2, lounge: { domesticPerYear: 8, internationalPerYear: null, condition: "2 per quarter on ₹60,000 spend in the previous quarter", verification: R }, pointValue: 0.25, pointBasis: "₹0.25 per Federal Reward Point (reported).", rules: { travel: rule(0.75, "3 RP / ₹100"), international: rule(0.75, "3 RP / ₹100"), dining: rule(0.5, "2 RP / ₹100"), ...spread(0.25, "1 RP / ₹100", ["amazon", "flipkart", "onlineShopping", "grocery", "offline", "foodDelivery"]), fuel: rule(0, "Excluded") }, sources: [asSrc(S.fedKfs), asSrc(S.fedKfs2), asSrc(S.fedCA), asSrc(S.celestaCA)] }),
  rep({ slug: "federal-imperio", name: "Federal Bank Imperio Credit Card", bank: "federal", networks: ["Visa", "Mastercard"], cats: ["lifetime-free", "lounge"], tier: "mid", url: "https://www.federal.bank.in", summary: "Lifetime-free mid-tier Federal card; 2 domestic lounge visits next quarter on ₹40,000 quarterly spend; 3.5% forex.", benefits: ["Lifetime free (for customers onboarded from 3 Apr 2023)", "2 domestic lounge visits on ₹40,000 quarterly spend"], ltf: true, forex: 3.5, lounge: { domesticPerYear: 8, internationalPerYear: 0, condition: "2 per quarter on ₹40,000 previous-quarter spend", verification: R }, pointValue: 0.25, pointBasis: "₹0.25 per Federal Reward Point (reported).", sources: [asSrc(S.fedKfs), asSrc(S.fedKfs2), asSrc(S.fedCA)] }),
  rep({ slug: "federal-signet", name: "Federal Bank Signet Credit Card", bank: "federal", networks: ["Visa"], cats: ["lifetime-free", "entry-level"], tier: "entry", url: "https://www.federal.bank.in", summary: "Lifetime-free entry Federal card for building credit; 1 domestic lounge visit next quarter on ₹20,000 quarterly spend; 3.5% forex.", benefits: ["Lifetime free (for customers onboarded from 3 Apr 2023)", "1 domestic lounge visit on ₹20,000 quarterly spend"], ltf: true, forex: 3.5, lounge: { domesticPerYear: 4, internationalPerYear: 0, condition: "1 per quarter on ₹20,000 previous-quarter spend", verification: R }, pointValue: 0.25, pointBasis: "₹0.25 per Federal Reward Point (reported).", sources: [asSrc(S.fedKfs), asSrc(S.fedKfs2), asSrc(S.fedCA)] }),

  // ───── Axis Bank ─────
  rep({ slug: "axis-burgundy-private", name: "Axis Bank Burgundy Private Credit Card", bank: "axis", networks: ["Visa"], cats: ["super-premium", "forex", "lounge", "travel"], tier: "super-premium", status: "invite-only", url: "https://axisbank.com/burgundyprivate/creditcard", summary: "'The One Card' for Axis Burgundy Private clients (~₹5 crore relationship): complimentary for them, else ₹50,000. 15 EDGE points per ₹200 (~6% on 5:4 travel transfers), including rent; nil forex; hotel memberships.", benefits: ["Complimentary for Burgundy Private clients (₹50,000 + GST otherwise)", "15 EDGE Reward Points per ₹200, incl. rent", "Nil forex markup", "Club Marriott, Accor Plus, Taj Epicure and EazyDiner Prime memberships", "30,000-point welcome bonus"], annual: 50000, waiverNote: "Complimentary while Burgundy Private status is held (Axis Bank).", forex: 0, lounge: { domesticPerYear: "unlimited", internationalPerYear: "unlimited", condition: "Reported", verification: R }, pointValue: 0.8, pointBasis: "5:4 transfers to airline/hotel partners, valued ≈ ₹1 per mile (reported).", rules: { ...spread(6, "15 RP / ₹200", [...EVERYDAY, "international"]), rent: rule(6, "15 RP / ₹200") }, sources: [asSrc(S.bpPage), asSrc(S.bpTnc), asSrc(S.bpCA), asSrc(S.bpPB), asSrc(S.bpSS)] }),
].map((c) => ({ ...c, lastVerified: D }));

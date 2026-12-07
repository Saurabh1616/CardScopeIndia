import type { CardCategory, CreditCard, Tier } from "@/lib/types";
import { lite, SRC, type Src } from "./catalog";

/* Batch 2 — cards found on issuer listing pages via the browser on 8 Dec 2026. Same rules as catalog.ts. */

const KOTAK: Src = ["kotak-list", "Kotak Mahindra Bank — Credit cards listing", "https://www.kotak.bank.in/en/personal-banking/cards/credit-cards.html", ["card list", "fees", "headline benefits"]];
const RBL: Src = ["rbl-list", "RBL Bank — Credit cards listing", "https://www.rbl.bank.in/personal-banking/cards/credit-cards", ["card list"]];
const HSBC: Src = ["hsbc-list", "HSBC India — Credit cards", "https://www.hsbc.bank.in/credit-cards/", ["card list"]];
const HSBC_FORM: Src = ["hsbc-form", "HSBC India — Credit card application form (fee table)", "https://www.hsbc.co.in/content/dam/hsbc/in/documents/help/forms/hsbc-credit-card-application-form.pdf", ["fees", "waiver"]];
const HSBC_APPLY: Src = ["hsbc-apply", "HSBC India — Online application (card summaries)", "https://www.accountopening.hsbc.co.in/credit-cards/", ["benefits", "fees"]];
const HDFC_LIST: Src = ["hdfc-list", "HDFC Bank — Credit cards listing", "https://www.hdfc.bank.in/credit-cards", ["card list"]];

type Row = readonly [slug: string, name: string, tier: Tier, cats: CardCategory[], summary: string];
const listOnly = (bank: string, src: Src, url: string, rows: readonly Row[]) =>
  rows.map(([slug, name, tier, cats, summary]) => lite({ slug, name, bank, cats, tier, url, summary: `${summary} Listed by the issuer; fees and benefits not yet verified.`, benefits: [], sources: [src] }));

export const catalogCards2: CreditCard[] = [
  // ───── Kotak Mahindra Bank (fees from listing page) ─────
  lite({ slug: "kotak-cashback-plus", name: "Kotak Cashback+ Credit Card", bank: "kotak", cats: ["cashback", "fuel"], tier: "mid", url: KOTAK[2], summary: "₹750 cashback card: 5% on online food delivery, groceries and entertainment, 3% on fuel.", benefits: ["5% cashback on online food deliveries, groceries and entertainment", "3% cashback on fuel spends"], joining: 0, annual: 750, currency: "Cashback", sources: [KOTAK] }),
  lite({ slug: "kotak-cashback-plus-prime", name: "Kotak Cashback+ Prime Credit Card", bank: "kotak", cats: ["cashback"], tier: "mid", url: KOTAK[2], summary: "Cashback+ variant with ₹750 joining and annual fee.", benefits: [], joining: 750, annual: 750, currency: "Cashback", sources: [KOTAK] }),
  lite({ slug: "kotak-air-plus-prime", name: "Kotak Air+ Prime Credit Card", bank: "kotak", cats: ["travel", "premium"], tier: "premium", url: KOTAK[2], summary: "Travel card at ₹3,000 + GST joining and annual fee.", benefits: [], joining: 3000, annual: 3000, sources: [KOTAK] }),
  lite({ slug: "kotak-indianoil", name: "IndianOil Kotak Credit Card", bank: "kotak", cats: ["fuel", "co-branded"], tier: "entry", url: KOTAK[2], summary: "Fuel co-brand at ₹449.", benefits: [], joining: 449, annual: 449, sources: [KOTAK] }),
  lite({ slug: "kotak-pvr-inox", name: "PVR INOX Kotak Credit Card", bank: "kotak", cats: ["co-branded", "entry-level"], tier: "entry", url: KOTAK[2], summary: "Movie co-brand: ₹0 joining, ₹499 annual fee.", benefits: [], joining: 0, annual: 499, sources: [KOTAK] }),
  lite({ slug: "kotak-indigo", name: "IndiGo Kotak Credit Card", bank: "kotak", cats: ["co-branded", "travel"], tier: "entry", url: KOTAK[2], summary: "IndiGo co-brand listed at ₹0 joining and annual fee (marked with an asterisk — conditions apply).", benefits: [], joining: 0, annual: 0, sources: [KOTAK] }),
  lite({ slug: "kotak-white", name: "Kotak White Credit Card", bank: "kotak", cats: ["premium", "rewards"], tier: "premium", url: KOTAK[2], summary: "₹3,000 joining and annual fee.", benefits: [], joining: 3000, annual: 3000, sources: [KOTAK] }),
  lite({ slug: "kotak-zen", name: "Kotak Zen Credit Card", bank: "kotak", cats: ["rewards", "shopping"], tier: "mid", url: KOTAK[2], summary: "₹1,500 joining and annual fee.", benefits: [], joining: 1500, annual: 1500, sources: [KOTAK] }),
  lite({ slug: "kotak-urbane-gold", name: "Kotak Urbane Gold Credit Card", bank: "kotak", cats: ["entry-level"], tier: "entry", url: KOTAK[2], summary: "₹0 joining, ₹199 annual fee waived at ₹15,000 annual spend.", benefits: ["Annual fee waived at ₹15,000 annual spend"], joining: 0, annual: 199, waiver: 15000, sources: [KOTAK] }),
  lite({ slug: "kotak-811", name: "Kotak 811 Credit Card", bank: "kotak", cats: ["entry-level"], tier: "entry", url: KOTAK[2], summary: "₹500 joining and annual fee.", benefits: [], joining: 500, annual: 500, sources: [KOTAK] }),
  lite({ slug: "kotak-811-dream-different", name: "Kotak 811 Dream Different Credit Card", bank: "kotak", cats: ["entry-level"], tier: "entry", url: KOTAK[2], summary: "₹250 joining fee, ₹0 annual fee (asterisked on Kotak's page).", benefits: [], joining: 250, annual: 0, sources: [KOTAK] }),
  ...listOnly("kotak", KOTAK, KOTAK[2], [
    ["kotak-league-platinum", "Kotak League Platinum Credit Card", "entry", ["rewards", "entry-level"], "Entry rewards card."],
    ["kotak-air-plus", "Kotak Air+ Credit Card", "mid", ["travel"], "Travel card."],
    ["kotak-indigo-premium", "IndiGo Kotak Premium Credit Card", "mid", ["co-branded", "travel"], "Premium IndiGo co-brand."],
    ["kotak-solitaire", "Kotak Solitaire Credit Card", "super-premium", ["super-premium"], "Kotak's top-tier card."],
  ]),

  // ───── RBL Bank ─────
  ...listOnly("rbl", RBL, RBL[2], [
    ["rbl-icon", "RBL Bank Icon Credit Card", "premium", ["premium", "rewards"], "Premium rewards card."],
    ["rbl-cookies", "RBL Bank Cookies Credit Card", "entry", ["entry-level", "shopping"], "Entry shopping card."],
    ["rbl-platinum-maxima-plus", "RBL Bank Platinum Maxima Plus Credit Card", "mid", ["rewards"], "Rewards card."],
    ["rbl-world-safari", "RBL Bank World Safari Credit Card", "premium", ["travel", "forex"], "Travel card with exclusive travel perks."],
  ]),

  // ───── HSBC ─────
  lite({ slug: "hsbc-taj", name: "HSBC Taj Credit Card", bank: "hsbc", cats: ["super-premium", "co-branded", "travel"], tier: "super-premium", url: HSBC[2], summary: "Taj (IHCL) co-brand at ₹1,10,000 joining and annual fee.", benefits: [], joining: 110000, annual: 110000, sources: [HSBC, HSBC_FORM] }),
  lite({ slug: "hsbc-premier", name: "HSBC Premier Credit Card", bank: "hsbc", cats: ["premium", "lounge", "travel"], tier: "premium", url: HSBC[2], summary: "For HSBC Premier customers: unlimited international lounges via LoungeKey and a 0.99% forex markup (HSBC service guide).", benefits: ["Unlimited international lounge access via LoungeKey for primary and add-on", "0.99% forex markup"], forex: 0.99, lounge: { domesticPerYear: null, internationalPerYear: "unlimited", condition: "LoungeKey, primary and add-on cardholders", verification: "verified" }, sources: [HSBC, ["hsbc-premier-guide", "HSBC India — Premier credit card service guide", "https://www.hsbc.co.in/content/dam/hsbc/in/documents/credit-cards/hsbc-cc-service-guide.pdf", ["lounge", "forex"]]] }),
  lite({ slug: "hsbc-platinum", name: "HSBC Visa Platinum Credit Card", bank: "hsbc", networks: ["Visa"], cats: ["lifetime-free", "entry-level"], tier: "entry", url: HSBC[2], summary: "No joining or annual fee per HSBC's fee table.", benefits: ["2,000 reward points on ₹5,000 spend within 30 days"], ltf: true, sources: [HSBC, HSBC_FORM, HSBC_APPLY] }),
  lite({ slug: "hsbc-rupay-platinum", name: "HSBC RuPay Platinum Credit Card", bank: "hsbc", networks: ["RuPay"], cats: ["lifetime-free", "upi", "entry-level"], tier: "entry", url: HSBC[2], summary: "No joining or annual fee per HSBC's fee table; RuPay network.", benefits: [], ltf: true, sources: [HSBC, HSBC_FORM] }),
  lite({ slug: "hsbc-rupay-cashback", name: "HSBC RuPay Cashback Credit Card", bank: "hsbc", networks: ["RuPay"], cats: ["cashback", "upi", "dining"], tier: "entry", url: HSBC_APPLY[2], summary: "₹499 RuPay card: 10% on dining, food delivery and grocery, 1% elsewhere — total cashback capped at ₹400 a month.", benefits: ["10% cashback on dining, food delivery and grocery", "1% on other eligible spends", "Total cashback capped at ₹400 a month"], annual: 499, waiver: 200000, currency: "Cashback", pointValue: 1, pointBasis: "Direct cashback.", rules: { dining: { rate: 10, capGroup: "all" }, foodDelivery: { rate: 10, capGroup: "all" }, grocery: { rate: 10, capGroup: "all" }, offline: { rate: 1, capGroup: "all" }, onlineShopping: { rate: 1, capGroup: "all" }, amazon: { rate: 1, capGroup: "all" }, flipkart: { rate: 1, capGroup: "all" }, travel: { rate: 1, capGroup: "all" } }, capGroups: { all: { monthlyCap: 400, label: "All cashback: ₹400 / month" } }, sources: [HSBC_APPLY, HSBC_FORM] }),

  // ───── HDFC Bank (more) ─────
  lite({ slug: "hdfc-regalia", name: "HDFC Bank Regalia Credit Card", bank: "hdfc", cats: ["rewards", "travel"], tier: "premium", status: "not-accepting", url: "https://www.hdfc.bank.in/credit-cards/regalia-credit-card", summary: "No longer issued to new customers. Existing holders earn 4 RP per ₹200 (from 15 May 2026).", benefits: ["4 Reward Points per ₹200 spent", "Up to 5X on SmartBuy"], annual: 2500, sources: [["hdfc-regalia", "HDFC Bank — Regalia Credit Card", "https://www.hdfc.bank.in/credit-cards/regalia-credit-card", ["status", "earn rate"]], SRC.hdfcMitc] }),
  lite({ slug: "hdfc-phonepe-ultimo", name: "PhonePe HDFC Bank Ultimo Credit Card", bank: "hdfc", cats: ["co-branded", "upi"], tier: "mid", url: HDFC_LIST[2], summary: "PhonePe co-brand; renewal fee waived at ₹2 lakh annual spend.", benefits: [], waiver: 200000, sources: [HDFC_LIST, SRC.hdfcKfs] }),
  ...listOnly("hdfc", HDFC_LIST, HDFC_LIST[2], [
    ["hdfc-phonepe-uno", "PhonePe HDFC Bank Uno Credit Card", "entry", ["co-branded", "upi"], "PhonePe co-brand."],
    ["hdfc-tata-neu-plus", "Tata Neu Plus HDFC Bank Credit Card", "entry", ["co-branded", "shopping"], "Entry Tata Neu co-brand earning NeuCoins."],
    ["hdfc-shoppers-stop", "Shoppers Stop HDFC Bank Credit Card", "entry", ["co-branded", "shopping"], "Shoppers Stop co-brand."],
    ["hdfc-shoppers-stop-black", "Shoppers Stop Black HDFC Bank Credit Card", "premium", ["co-branded", "shopping"], "Premium Shoppers Stop co-brand."],
    ["hdfc-moneyback", "HDFC Bank MoneyBack Credit Card", "entry", ["entry-level", "rewards"], "Entry rewards card."],
    ["hdfc-indianoil", "IndianOil HDFC Bank Credit Card", "entry", ["fuel", "co-branded"], "Fuel co-brand with IndianOil."],
  ]),

  // ───── Axis Bank (more) ─────
  ...listOnly("axis", SRC.axisList, SRC.axisList[2], [
    ["axis-rewards", "Axis Bank REWARDS Credit Card", "mid", ["rewards"], "Rewards card (marked 'Best Seller' by Axis)."],
    ["axis-aura", "Axis Bank AURA Credit Card", "entry", ["entry-level"], "Lifestyle card."],
    ["axis-shoppers-stop", "Axis Bank Shoppers Stop Credit Card", "mid", ["co-branded", "shopping"], "Shoppers Stop co-brand."],
    ["axis-fibe", "Fibe Axis Bank Credit Card", "entry", ["co-branded", "entry-level"], "Fintech co-brand with Fibe."],
    ["axis-kwik", "Kwik Axis Bank Credit Card", "entry", ["entry-level"], "Digital card."],
    ["axis-samsung-infinite", "Samsung Axis Bank Infinite Credit Card", "premium", ["co-branded", "premium"], "Samsung co-brand, premium variant."],
    ["axis-samsung-signature", "Samsung Axis Bank Signature Credit Card", "mid", ["co-branded", "shopping"], "Samsung co-brand."],
    ["axis-flipkart-super-elite", "Flipkart Axis Bank Super Elite Credit Card", "entry", ["co-branded", "shopping", "cashback"], "Flipkart co-brand variant."],
    ["axis-supermoney-rupay", "Axis Bank SuperMoney RuPay Credit Card", "entry", ["upi", "co-branded"], "RuPay card for UPI."],
  ]),

  // ───── ICICI Bank (more) ─────
  ...listOnly("icici", SRC.iciciList, SRC.iciciList[2], [
    ["icici-csk", "Chennai Super Kings ICICI Bank Credit Card", "entry", ["co-branded"], "Card for cricket fans."],
    ["icici-emirates-emeralde", "ICICI Bank Emirates Emeralde Credit Card", "super-premium", ["co-branded", "travel", "super-premium"], "Emirates co-brand: high-end flying perks."],
    ["icici-emirates-sapphiro", "ICICI Bank Emirates Sapphiro Credit Card", "premium", ["co-branded", "travel", "premium"], "Emirates co-brand: luxury travel and lifestyle."],
    ["icici-emirates-rubyx", "ICICI Bank Emirates Rubyx Credit Card", "mid", ["co-branded", "travel"], "Emirates Skywards co-brand for frequent flyers."],
    ["icici-expressions", "ICICI Bank Expressions Credit Card", "entry", ["entry-level"], "Custom-design card."],
    ["icici-hpcl-coral", "ICICI Bank HPCL Coral Credit Card", "entry", ["fuel", "co-branded"], "Automobile-associated benefits with HPCL."],
    ["icici-mmt-platinum", "MakeMyTrip ICICI Bank Platinum Credit Card", "entry", ["co-branded", "travel"], "MakeMyTrip co-brand."],
    ["icici-mmt-signature", "MakeMyTrip ICICI Bank Signature Credit Card", "mid", ["co-branded", "travel"], "MakeMyTrip co-brand for frequent holiday-goers."],
    ["icici-parakram", "ICICI Bank Parakram Credit Card", "entry", ["entry-level"], "For defence personnel."],
    ["icici-parakram-select", "ICICI Bank Parakram Select Credit Card", "mid", ["rewards"], "For Indian defence and paramilitary personnel."],
  ]),

  // ───── AU Small Finance Bank (more) ─────
  ...listOnly("au", SRC.auList, SRC.auList[2], [
    ["au-ananta", "AU Ananta Credit Card", "mid", ["rewards"], "Up to 15% discount on partner merchants, travel benefits, accelerated points."],
    ["au-laksya", "AU Laksya Credit Card", "mid", ["rewards", "lounge"], "Up to 15% instant discount with partners, complimentary airport lounge access."],
    ["au-tejas", "AU Tejas Credit Card", "mid", ["cashback", "rewards"], "5 RP on AU Rewardz, up to 10% cashback on chosen categories."],
    ["au-prathama", "AU Prathama Credit Card", "entry", ["entry-level"], "Up to 2 RP on contactless spends, 1% fuel surcharge waiver."],
    ["au-instapay", "AU InstaPay RuPay Credit Card", "entry", ["upi", "lifetime-free"], "RuPay card for UPI and QR payments (lifetime free per AU listing)."],
    ["au-nomo", "AU NOMO FD Credit Card", "entry", ["entry-level"], "FD-backed card; ₹199 one-time fee per AU listing."],
    ["au-xcite", "AU SwipeUp Xcite Credit Card", "entry", ["lifetime-free", "entry-level"], "Lifetime free per AU listing."],
    ["au-xcite-ace", "AU Xcite Ace Credit Card", "entry", ["cashback"], "Cashback-focused Xcite variant."],
    ["au-xcite-ultra", "AU Xcite Ultra Credit Card", "mid", ["rewards"], "Premium Xcite variant."],
    ["au-paytm", "Paytm AU Credit Card", "entry", ["co-branded", "upi"], "Paytm co-brand with rewards on UPI."],
    ["au-kosmo", "AU Kosmo Credit Card", "entry", ["rewards"], "Rewards card."],
    ["au-zaggle", "AU Zaggle Credit Card", "entry", ["co-branded", "upi"], "Zaggle co-brand: 8% Zagg Coins on UPI (per AU listing)."],
    ["au-cheq", "CheQ AU Credit Card", "entry", ["co-branded", "utility"], "Rewards on bill payments via CheQ."],
  ]),
];

// Issuer listings tag these as lifetime free (AU listing; Axis listing badges, which may reflect a current offer).
for (const c of [...catalogCards2]) {
  if (c.slug === "au-instapay" || c.slug === "au-xcite") {
    c.fees = { ...c.fees, joining: 0, annual: 0, lifetimeFree: true };
    c.notVerified = c.notVerified.filter((f) => f !== "Annual fee");
  }
}

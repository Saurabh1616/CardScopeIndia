import type { CreditCard } from "@/lib/types";
import { lite, type Src } from "./catalog";

/* Batch 3 (8 Dec 2026): UPI-first RuPay cards and new SBI co-brands. */

const PP_BLACK: Src = ["sbi-pp-black", "SBI Card — PhonePe SBI Card SELECT BLACK", "https://www.sbicard.com/en/personal/credit-cards/phonepe-sbi-card-select-black.html", ["fees", "waiver", "welcome", "lounge"]];
const PP_PRESS: Src = ["pp-press", "PhonePe — SBI Card partnership press release", "https://www.phonepe.com/press/sbi-card-and-phonepe-forms-strategic-partnership-launch-co-branded-phonepe-sbi-card/", ["variants", "welcome", "milestone"], 2];
const PP_PURPLE: Src = ["pp-purple", "PhonePe — PhonePe SBI Card PURPLE", "https://www.phonepe.com/credit-cards/phonepe-sbi-card-purple-credit-card/", ["fees", "point value"], 2];
const PP_CAPS: Src = ["pp-caps", "PickMyCard — PhonePe SBI SELECT BLACK (updated 28 Sep 2026)", "https://www.pickmycard.in/cards/phonepe-sbi-select-black", ["monthly caps", "earn rates"], 3];
const PP_JUL: Src = ["pp-jul26", "CardAdvisor — PhonePe SBI SELECT BLACK review 2026", "https://cardadvisor.in/articles/phonepe-sbi-select-black-review-2026", ["July 2026 change"], 3];
const ETERNAL: Src = ["eternal-page", "SBI Card — Eternal SBI Card", "https://www.sbicard.com/en/personal/credit-cards/eternal-sbi-card.html", ["product page"]];
const ETERNAL_CNBC: Src = ["eternal-cnbc", "CNBC-TV18 via SBI Card newsroom — Eternal SBI Card launch (15 Oct 2026)", "https://www.sbicard.com/sbi-card-en/assets/docs/pdf/who-we-are/news/2026/CNBC-TV18-23oct.pdf", ["fees", "waiver", "welcome"]];
const ETERNAL_ET: Src = ["eternal-et", "Economic Times via SBI Card newsroom — Eternal SBI Card benefits", "https://www.sbicard.com/sbi-card-en/assets/docs/pdf/who-we-are/news/2026/Economic-Times-23oct.pdf", ["discounts", "cashback cap"]];
const ETERNAL_CAP: Src = ["eternal-fbn", "FinTech BizNews — Eternal SBI Card launch details", "https://fintechbiznews.com/lenders-banks/co-branded-eternal-sbi-card-launched", ["combined ₹2,000 cap"], 3];
const KIWI: Src = ["kiwi-blog", "Kiwi — YES Bank RuPay credit card for UPI (official blog)", "https://gokiwi.in/blog/yes-bank-credit-card-for-upi", ["fees", "UPI cashback"], 2];
const KIWI_FX: Src = ["kiwi-bb", "BankBazaar — YES Bank Klick RuPay (fees table)", "https://www.bankbazaar.com/credit-card/yes-bank-klick-credit-card.html", ["forex markup"], 3];
const SLICE: Src = ["slice-pr", "slice — Launch press release (PR Newswire)", "https://www.prnewswire.com/in/news-releases/slice-launches-flagship-credit-card-and-indias-first-upi-powered-bank-branch-302495390.html", ["launch", "fees", "headline cashback"], 2];
const SLICE_OPEN: Src = ["slice-ibs", "IBS Intelligence — slice opens UPI card to all users (31 Mar 2026)", "https://ibsintelligence.com/ibsi-news/slice-rolls-out-upi-linked-credit-card-to-all-users/", ["availability"], 3];
const SLICE_REV: Src = ["slice-rev", "CardAdvisor — slice UPI credit card review 2026", "https://cardadvisor.in/articles/slice-upi-credit-card-review-2026", ["realistic earn", "forex"], 3];
const JUPITER: Src = ["jupiter-ca", "CardAdvisor — Fintech credit cards (Jupiter Edge+)", "https://cardadvisor.in/banks/fintech-credit-cards", ["fees", "reward rates"], 3];

export const catalogCards3: CreditCard[] = [
  lite({
    slug: "phonepe-sbi-select-black", name: "PhonePe SBI Card SELECT BLACK", bank: "sbi-card", networks: ["RuPay", "Visa"], cats: ["co-branded", "upi", "rewards", "utility", "lounge"], tier: "mid",
    url: PP_BLACK[2],
    summary: "₹1,499 PhonePe co-brand (fee offset by a ₹1,500 PhonePe gift card). Up to 10% back as points on PhonePe spends; caps were halved in July 2026.",
    benefits: ["₹1,500 PhonePe gift card on joining-fee payment", "Up to 10% value back as reward points on PhonePe spends (1 RP = ₹1)", "4 domestic lounge visits a year (max 1 per quarter)", "₹5,000 travel voucher at ₹5 lakh annual spend", "Fee reversed at ₹3 lakh annual spend"],
    annual: 1499, waiver: 300000, currency: "Reward Points", pointValue: 1, pointBasis: "1 RP = ₹1 as statement credit or vouchers (PhonePe / SBI Card).",
    lounge: { domesticPerYear: 4, internationalPerYear: 0, condition: "Max 1 per quarter", verification: "verified" },
    welcome: "₹1,500 PhonePe gift card on joining-fee realisation.",
    milestones: [{ spend: 500000, period: "year", value: 5000, label: "₹5,000 travel voucher at ₹5 lakh annual spend" }],
    rules: {
      utilities: { rate: 10, label: "10 RP / ₹100 on PhonePe spends (bills, recharges)", capGroup: "pp", note: "Assumes bills are paid through PhonePe.", verification: "reported" },
      onlineShopping: { rate: 5, label: "5 RP / ₹100 online", capGroup: "online", verification: "reported" },
      amazon: { rate: 5, label: "5 RP / ₹100 online", capGroup: "online", verification: "reported" },
      flipkart: { rate: 5, label: "5 RP / ₹100 online", capGroup: "online", verification: "reported" },
      foodDelivery: { rate: 5, label: "5 RP / ₹100 online", capGroup: "online", verification: "reported" },
    },
    capGroups: { pp: { monthlyCap: 1500, label: "PhonePe spends: 1,500 RP / month (+500 on PhonePe insurance)" }, online: { monthlyCap: 1000, label: "Online: 1,000 RP / month" } },
    changes: [{ date: "2026-07-01", title: "Monthly reward caps halved (reported)", current: "1,500 RP/month on PhonePe spends (500 on insurance)", impact: "negative", sourceId: "pp-jul26", verification: "reported" }],
    sources: [PP_BLACK, PP_PRESS, PP_CAPS, PP_JUL],
  }),
  lite({
    slug: "phonepe-sbi-purple", name: "PhonePe SBI Card PURPLE", bank: "sbi-card", networks: ["RuPay", "Visa"], cats: ["co-branded", "upi", "entry-level"], tier: "entry",
    url: PP_PURPLE[2],
    summary: "₹499 entry PhonePe co-brand: join with ₹499, get ₹500 back as a PhonePe e-gift voucher. Points worth ₹1 each.",
    benefits: ["₹500 PhonePe e-gift voucher on joining-fee payment", "1 RP = ₹1 as statement credit or vouchers"],
    annual: 499, currency: "Reward Points", pointValue: 1, pointBasis: "1 RP = ₹1 (PhonePe).",
    welcome: "₹500 PhonePe e-gift voucher on joining-fee payment.",
    sources: [PP_PURPLE, PP_PRESS],
  }),
  lite({
    slug: "eternal-sbi", name: "Eternal SBI Card", bank: "sbi-card", networks: ["Mastercard", "RuPay"], cats: ["co-branded", "cashback", "dining", "upi"], tier: "entry",
    url: ETERNAL[2],
    summary: "Zomato-parent Eternal's co-brand (launched Oct 2026): 10% off Zomato, District and Bistro, 5% cashback at Uber, ixigo, Urban Company and Apollo 24|7. ₹499 fee, waived at ₹2 lakh.",
    benefits: ["10% instant discount on Zomato, District, Bistro and Blinkit electronics & beauty", "5% instant discount on other eligible Blinkit purchases", "Eternal-platform discounts capped at ₹2,000 a month combined", "5% cashback (up to ₹1,000 a month) at Uber, ixigo, Urban Company, Apollo 24|7", "6-month Zomato Gold on the ₹499 joining fee"],
    annual: 499, waiver: 200000, currency: "Cashback", pointValue: 1, pointBasis: "Instant discounts and statement-credit cashback.",
    welcome: "Complimentary 6-month Zomato Gold membership.",
    rules: {
      foodDelivery: { rate: 10, label: "10% instant discount on Zomato", capGroup: "eternal", note: "Assumes food delivery is on Zomato." },
      grocery: { rate: 5, label: "5% on eligible Blinkit purchases", capGroup: "eternal", note: "Assumes groceries are bought on Blinkit." },
    },
    capGroups: { eternal: { monthlyCap: 2000, label: "Eternal platforms: ₹2,000 / month combined" } },
    changes: [{ date: "2026-10-15", title: "Card launched (early access from 22 Oct 2026)", current: "Applications open in phases via Zomato, Blinkit and District apps", impact: "positive", sourceId: "eternal-cnbc", verification: "verified" }],
    sources: [ETERNAL, ETERNAL_CNBC, ETERNAL_ET, ETERNAL_CAP],
  }),
  lite({
    slug: "kiwi-yes-klick", name: "Kiwi RuPay Credit Card (YES Bank Klick)", bank: "yes", networks: ["RuPay"], cats: ["lifetime-free", "upi", "cashback", "entry-level"], tier: "entry",
    url: "https://gokiwi.in/",
    summary: "Lifetime-free virtual RuPay card for UPI, managed in the Kiwi app: 1.5% back on UPI scan & pay, 0.5% on online payments. New cards via YES Bank (also AU and PNB); older ones on Axis.",
    benefits: ["1.5% cashback on UPI Scan & Pay", "0.5% cashback on online payments", "No joining or annual fee", "Optional Kiwi Neon membership for higher cashback"],
    ltf: true, forex: 2.75, currency: "Kiwis (cashback)", pointValue: 1, pointBasis: "Rates shown as % value back, as stated by Kiwi.",
    rules: {
      upi: { rate: 1.5, label: "1.5% on UPI Scan & Pay" },
      onlineShopping: { rate: 0.5, label: "0.5% on online payments" },
      amazon: { rate: 0.5, label: "0.5% on online payments" },
      flipkart: { rate: 0.5, label: "0.5% on online payments" },
      foodDelivery: { rate: 0.5, label: "0.5% on online payments" },
    },
    sources: [KIWI, KIWI_FX],
  }),
  lite({
    slug: "slice-upi", name: "slice UPI Credit Card (super card)", bank: "slice", networks: ["RuPay"], cats: ["lifetime-free", "upi", "cashback", "entry-level", "forex"], tier: "entry",
    url: SLICE[2],
    summary: "Lifetime-free UPI credit card from slice Small Finance Bank: 'up to 3%' cashback (≈1% realistic per reviews), zero forex, and 'slice in 3' interest-free split. Open to all users since Mar 2026.",
    benefits: ["No joining or annual fee", "Up to 3% cashback on spends (headline)", "'slice in 3' — split a purchase into 3 interest-free instalments", "Works on any UPI QR code"],
    ltf: true, forex: 0, currency: "Cashback",
    drawbacks: ["Headline 3% needs conditions most users won't meet — reviews put the realistic rate near 1%", "No lounge or premium benefits"],
    changes: [{ date: "2026-03-31", title: "Opened to all users", previous: "Invite-only (since Jul 2025)", current: "Generally available", impact: "positive", sourceId: "slice-ibs", verification: "reported" }],
    sources: [SLICE, SLICE_OPEN, SLICE_REV],
  }),
  lite({
    slug: "jupiter-edge-plus-csb", name: "Jupiter Edge+ CSB Bank RuPay Credit Card", bank: "csb", networks: ["RuPay"], cats: ["upi", "travel", "entry-level"], tier: "entry",
    url: JUPITER[2],
    summary: "Jupiter app RuPay card issued by CSB Bank, reported with no annual fee: 5% on travel, 1% on online shopping.",
    benefits: ["5% on travel (reported)", "1% on online shopping (reported)", "UPI-ready RuPay card"],
    annual: 0, currency: "Cashback",
    sources: [JUPITER],
  }),
];

// super.money (Axis Bank SuperMoney RuPay) — UPI cashback details reported by a partner-competitor blog.
export const superMoneyPatch = {
  summary: "Lifetime-free RuPay card from super.money and Axis Bank: 3% cashback on UPI spends, capped at ₹500 per billing cycle (reported).",
  benefits: ["3% cashback on UPI spends (capped at ₹500 per cycle)", "Lifetime free"],
};

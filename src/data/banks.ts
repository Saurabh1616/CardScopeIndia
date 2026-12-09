import type { Bank } from "@/lib/types";

// Colours are used only to tint the illustrative card art. No bank logos are reproduced.
export const banks: Bank[] = [
  { slug: "hdfc", name: "HDFC Bank", type: "Private bank", website: "https://www.hdfc.bank.in/credit-cards", color: "#1c3f94" },
  { slug: "sbi-card", name: "SBI Card", type: "Card issuer", website: "https://www.sbicard.com/en/personal/credit-cards.html", color: "#1d6fb8" },
  { slug: "axis", name: "Axis Bank", type: "Private bank", website: "https://www.axis.bank.in/cards/credit-card", color: "#8a1538" },
  { slug: "icici", name: "ICICI Bank", type: "Private bank", website: "https://www.icici.bank.in/personal-banking/cards/credit-card", color: "#b5461b" },
  { slug: "idfc-first", name: "IDFC FIRST Bank", type: "Private bank", website: "https://www.idfcfirst.bank.in/credit-card", color: "#9c1c26" },
  { slug: "amex", name: "American Express India", type: "Card issuer", website: "https://www.americanexpress.com/in/credit-cards/", color: "#2671b9" },
  { slug: "hsbc", name: "HSBC India", type: "Foreign bank", website: "https://www.hsbc.co.in/credit-cards/", color: "#a8000b" },
  { slug: "federal", name: "Federal Bank", type: "Private bank", website: "https://www.federal.bank.in", color: "#1b4d8f" },
  { slug: "au", name: "AU Small Finance Bank", type: "Small finance bank", website: "https://www.au.bank.in/personal-banking/credit-cards", color: "#6a2c8c" },
  { slug: "indusind", name: "IndusInd Bank", type: "Private bank", website: "https://www.indusind.bank.in/in/en/personal/cards/credit-card.html", color: "#7a1f2b" },
  { slug: "kotak", name: "Kotak Mahindra Bank", type: "Private bank", website: "https://www.kotak.bank.in/en/personal-banking/cards/credit-cards.html", color: "#d6232a" },
  { slug: "rbl", name: "RBL Bank", type: "Private bank", website: "https://www.rbl.bank.in/personal-banking/cards/credit-cards", color: "#21409a" },
  { slug: "yes", name: "YES Bank", type: "Private bank", website: "https://www.yesbank.in", color: "#0b3c8c" },
  { slug: "slice", name: "slice Small Finance Bank", type: "Small finance bank", website: "https://www.prnewswire.com/in/news-releases/slice-launches-flagship-credit-card-and-indias-first-upi-powered-bank-branch-302495390.html", color: "#5b2bd6" },
  { slug: "csb", name: "CSB Bank", type: "Private bank", website: "https://www.csb.co.in", color: "#c8102e" },
  { slug: "bob", name: "Bank of Baroda (BOBCARD)", type: "Public sector bank", website: "https://www.bobcard.co.in", color: "#f15a22" },
  { slug: "standard-chartered", name: "Standard Chartered", type: "Foreign bank", website: "https://www.sc.com/in/credit-cards", color: "#0a7d3b" },
  { slug: "indian-bank", name: "Indian Bank", type: "Public sector bank", website: "https://www.indianbank.in", color: "#1f5aa6" },
];

export const bankBySlug = (slug: string) => banks.find((b) => b.slug === slug);

import type { SpendCategory } from "./types";

export const SPEND_CATEGORIES: { key: SpendCategory; label: string; hint: string }[] = [
  { key: "amazon", label: "Amazon", hint: "Amazon.in shopping" },
  { key: "flipkart", label: "Flipkart", hint: "Flipkart shopping" },
  { key: "foodDelivery", label: "Food delivery", hint: "Swiggy / Zomato" },
  { key: "onlineShopping", label: "Other online shopping", hint: "Myntra, Nykaa, other sites" },
  { key: "grocery", label: "Grocery", hint: "Supermarkets, kirana" },
  { key: "dining", label: "Dining out", hint: "Restaurants, cafés" },
  { key: "travel", label: "Travel", hint: "Flights, hotels (booked direct)" },
  { key: "fuel", label: "Fuel", hint: "Petrol / diesel" },
  { key: "utilities", label: "Utility bills", hint: "Electricity, mobile, broadband" },
  { key: "insurance", label: "Insurance", hint: "Premiums" },
  { key: "rent", label: "Rent", hint: "Via rent platforms" },
  { key: "education", label: "Education", hint: "School / college fees" },
  { key: "upi", label: "UPI (RuPay credit)", hint: "Scan & pay with credit" },
  { key: "international", label: "International", hint: "Foreign-currency spends" },
  { key: "offline", label: "Other offline", hint: "Everything else in stores" },
];

export const ONLINE_CATEGORIES: SpendCategory[] = ["amazon", "flipkart", "foodDelivery", "onlineShopping"];

export type SpendProfile = Partial<Record<SpendCategory, number>>;

export const emptyProfile = (): Record<SpendCategory, number> =>
  Object.fromEntries(SPEND_CATEGORIES.map((c) => [c.key, 0])) as Record<SpendCategory, number>;

export const totalSpend = (p: SpendProfile) => Object.values(p).reduce<number>((a, b) => a + (b ?? 0), 0);

/** Reference profiles used by the "Best cards" engine. Monthly ₹. Documented on /methodology. */
export const PROFILES: Record<string, { label: string; spend: SpendProfile }> = {
  starter: {
    label: "Starter — ₹15,000/month",
    spend: { amazon: 2500, flipkart: 1500, foodDelivery: 2500, onlineShopping: 1500, grocery: 3000, dining: 1000, utilities: 1500, offline: 1500 },
  },
  general: {
    label: "Everyday — ₹40,000/month",
    spend: { amazon: 5000, flipkart: 3000, foodDelivery: 5000, onlineShopping: 4000, grocery: 7000, dining: 3000, travel: 3000, fuel: 3000, utilities: 3000, offline: 4000 },
  },
  online: {
    label: "Online-heavy — ₹40,000/month",
    spend: { amazon: 8000, flipkart: 6000, foodDelivery: 6000, onlineShopping: 12000, grocery: 4000, dining: 2000, offline: 2000 },
  },
  amazon: { label: "Amazon-focused", spend: { amazon: 15000, foodDelivery: 3000, grocery: 5000, offline: 5000 } },
  flipkart: { label: "Flipkart-focused", spend: { flipkart: 15000, foodDelivery: 3000, grocery: 5000, offline: 5000 } },
  food: { label: "Food delivery-focused", spend: { foodDelivery: 12000, grocery: 6000, dining: 3000, offline: 5000 } },
  grocery: { label: "Grocery-focused", spend: { grocery: 15000, foodDelivery: 3000, offline: 6000 } },
  dining: { label: "Dining-focused", spend: { dining: 12000, foodDelivery: 4000, offline: 6000 } },
  fuel: { label: "Fuel-focused", spend: { fuel: 8000, grocery: 5000, offline: 7000 } },
  utilities: { label: "Bills-focused", spend: { utilities: 8000, grocery: 6000, offline: 8000 } },
  travel: { label: "Traveller — ₹80,000/month", spend: { travel: 30000, international: 10000, dining: 8000, onlineShopping: 8000, grocery: 8000, offline: 16000 } },
  international: { label: "International spender", spend: { international: 30000, travel: 10000, dining: 5000, offline: 10000 } },
  high: {
    label: "High spender — ₹2,00,000/month",
    spend: { amazon: 15000, flipkart: 10000, foodDelivery: 10000, onlineShopping: 25000, grocery: 20000, dining: 20000, travel: 50000, utilities: 10000, insurance: 10000, offline: 30000 },
  },
  upi: { label: "UPI-heavy", spend: { upi: 15000, grocery: 5000, offline: 5000 } },
};

export const inr = (n: number, opts: { compact?: boolean } = {}) => {
  if (opts.compact && Math.abs(n) >= 100000) return `₹${(n / 100000).toFixed(n % 100000 === 0 ? 0 : 1)}L`;
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
};

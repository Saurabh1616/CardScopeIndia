import Link from "next/link";
import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = { title: "Credit card guides", description: "Plain-English guides to fee waivers, reward caps, point values, forex markup and reading a bank's MITC.", alternates: { canonical: "/guides" } };

export default function GuidesPage() {
  return (
    <>
      <PageHeader eyebrow="Guides" title="Understand the fine print">Short, practical explainers. Examples link to real cards in the database.</PageHeader>
      <Container className="py-10">
        <Prose>
          <h2 id="lifetime-free">Lifetime free vs. fee waiver</h2>
          <p>A <strong>lifetime-free</strong> card has no joining or annual fee with no conditions — e.g. <Link href="/cards/amazon-pay-icici">Amazon Pay ICICI</Link>. A <strong>fee-waiver</strong> card charges a fee unless you hit an annual spend target — e.g. <Link href="/cards/sbi-cashback">CASHBACK SBI</Link> waives its ₹999 renewal at ₹2 lakh. Miss the target and you pay the fee plus 18% GST.</p>

          <h2 id="caps">Why “5% cashback” is rarely 5%</h2>
          <p>Most accelerated rates have a monthly or quarterly cap. HDFC Millennia pays 5% on ten brands but stops at ₹1,000 a month, so anything above ₹20,000 a month on those brands earns nothing extra. Always divide the cap by the rate to find the spend ceiling.</p>

          <h2 id="point-value">Points are only worth what you redeem them for</h2>
          <p>The same HDFC point is worth ₹0.65 in one catalogue, ₹0.50 on flights and hotels, and ₹0.15 as statement credit. We show the value we used and the alternatives on each card, so you can redo the maths for how you actually redeem.</p>

          <h2 id="exclusions">Exclusions quietly cut your rate</h2>
          <p>Rent, wallet loads, fuel, insurance, utilities, education and government payments are commonly excluded. If a large part of your spend is bills, a 1.5% card that rewards them can beat a 5% card that doesn&apos;t. Our <Link href="/calculator">calculator</Link> counts excluded spends as zero.</p>

          <h2 id="forex">Forex markup</h2>
          <p>Card spends in a foreign currency usually carry a 1–3.5% markup plus 18% GST on that markup. A ₹1 lakh trip at 3.5% costs ₹4,130 extra. Zero-forex cards like <Link href="/cards/scapia-federal">Scapia</Link> avoid this; also refuse “pay in INR” abroad (dynamic currency conversion), which several banks now charge for separately.</p>

          <h2 id="lounge">Lounge access now usually needs spending</h2>
          <p>Through 2026 many banks tied lounge visits to spend in the previous month or quarter — HDFC Regalia Gold needs ₹60,000 in the preceding quarter for 3 visits. Check the condition, not just the count.</p>

          <h2 id="mitc">How to read an MITC</h2>
          <p>The Most Important Terms &amp; Conditions document lists fees, interest, late charges, reward rules and caps. Search it for your card name, then for “capped”, “excluded” and “waiver”. It is the document we treat as authoritative when a marketing page disagrees.</p>

          <h2 id="score">Credit scores and approval</h2>
          <p>Indian banks don&apos;t publish score cut-offs. Income, existing relationship, city and credit history all matter, and approval is never guaranteed. For a first card, FD-backed cards are the most reliable route.</p>
        </Prose>
      </Container>
    </>
  );
}

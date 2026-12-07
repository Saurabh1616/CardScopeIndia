import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui";
import { Prose } from "@/components/Prose";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Disclaimer", alternates: { canonical: "/disclaimer" } };

export default function DisclaimerPage() {
  return (
    <>
      <PageHeader eyebrow="Legal" title="Disclaimer" />
      <Container className="py-10">
        <Prose>
          <p><strong>{SITE.disclaimer}</strong></p>
          <h2>What the labels mean</h2>
          <ul>
            <li><strong>Official source</strong> — taken from the issuing bank&apos;s or partner&apos;s own document on the date shown.</li>
            <li><strong>Reported</strong> — reported by a financial publication; not yet confirmed in a bank document.</li>
            <li><strong>Estimate</strong> — calculated or valued by us; assumptions are stated.</li>
            <li><strong>Not verified</strong> — we couldn&apos;t find a source; do not rely on any figure for it.</li>
          </ul>
          <h2>No guarantees</h2>
          <p>Reward estimates depend on merchant classification, the bank&apos;s current terms and how you redeem. They are not guaranteed savings. Approval for any card is solely the bank&apos;s decision. Card images are illustrations, not actual card designs, and trademarks belong to their owners.</p>
        </Prose>
      </Container>
    </>
  );
}

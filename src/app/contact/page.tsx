import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader } from "@/components/ui";
import { Prose } from "@/components/Prose";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <>
      <PageHeader eyebrow="Contact" title="Get in touch" />
      <Container className="py-10">
        <Prose>
          <p>Spotted a wrong fee or a change we missed? The fastest route is the <strong>Report incorrect information</strong> link at the bottom of every <Link href="/cards">card page</Link> — it records exactly which card and field you mean.</p>
          {SITE.reportEmail ? <p>Everything else: <a href={`mailto:${SITE.reportEmail}`}>{SITE.reportEmail}</a></p> : <p>A contact email hasn&apos;t been configured for this deployment yet (set <code>NEXT_PUBLIC_REPORT_EMAIL</code>).</p>}
          <p>We can&apos;t help with individual applications, approvals or disputes — please contact your bank directly.</p>
        </Prose>
      </Container>
    </>
  );
}

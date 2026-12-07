import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <>
      <PageHeader eyebrow="Legal" title="Privacy policy" />
      <Container className="py-10">
        <Prose>
          <h2>What we collect</h2>
          <p>The calculator, card finder and comparison tool run in your browser. The spending and income figures you enter are not sent to our servers. We never ask for PAN, Aadhaar, card numbers, CVV, OTPs or bank credentials.</p>
          <p>If you submit a “Report incorrect information” form, we store the card, the field, your description and any source URL you provide, plus a timestamp, to review the correction. Please don&apos;t include personal details.</p>
          <h2>Cookies and storage</h2>
          <p>We store your light/dark theme choice in your browser&apos;s local storage. No advertising or tracking cookies are set by this site. We use Vercel Web Analytics and Speed Insights, which count page views and measure page speed without cookies and without identifying you.</p>
          <h2>Hosting</h2>
          <p>The site is hosted on third-party infrastructure (e.g. Vercel, Supabase), which may process standard request logs such as IP address for security and rate limiting.</p>
          <h2>Contact</h2>
          <p>For privacy requests, use the contact page.</p>
        </Prose>
      </Container>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader } from "@/components/ui";
import { Prose } from "@/components/Prose";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "About", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About" title="An independent research tool for Indian credit cards" />
      <Container className="py-10">
        <Prose>
          <p>{SITE.name} exists because card benefits in India change constantly — 2026 alone saw dozens of devaluations — and most comparison sites don&apos;t show where their numbers come from.</p>
          <p>Our rules are simple: every figure links to a source, missing data says “Not verified”, rankings come from a published formula, and we track what changed so you notice before your renewal fee does.</p>
          <p>We&apos;re not affiliated with any bank or card network, and no ranking is paid for. Read the <Link href="/methodology">methodology</Link> and <Link href="/disclaimer">disclaimer</Link>.</p>
        </Prose>
      </Container>
    </>
  );
}

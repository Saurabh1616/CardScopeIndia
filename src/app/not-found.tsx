import { ButtonLink, Container } from "@/components/ui";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-2 text-3xl font-semibold">Page not found</h1>
      <p className="mt-3 text-muted">The card or page you&apos;re looking for isn&apos;t in our database.</p>
      <div className="mt-6 flex justify-center gap-2"><ButtonLink href="/cards">Browse cards</ButtonLink><ButtonLink href="/" variant="ghost">Home</ButtonLink></div>
    </Container>
  );
}

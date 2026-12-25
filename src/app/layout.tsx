import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE } from "@/lib/site";

// Re-read data (Supabase) at most once daily (matches sync-cards workflow); with seed data pages are static.
export const revalidate = 86400;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — Compare Indian credit cards with verified data`, template: `%s · ${SITE.name}` },
  description: "Explore, compare, and discover India's credit cards with verified benefits, transparent rewards, and intelligent recommendations.",
  // Pages that set their own canonical replace this one; "./" resolves to the current page.
  alternates: { canonical: "./" },
  openGraph: { siteName: SITE.name, type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};

// Applies the saved theme (light / dark / system) before paint; dark by default.
const themeScript = `(function(){var d=true;try{var t=localStorage.getItem('theme');if(t==='light')d=false;else if(t==='system')d=window.matchMedia('(prefers-color-scheme: dark)').matches}catch(e){}if(d)document.documentElement.classList.add('dark')})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-bg text-ink">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

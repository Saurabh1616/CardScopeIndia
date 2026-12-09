"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Monitor, Moon, Sun, X } from "lucide-react";
import clsx from "clsx";
import { NAV } from "@/lib/site";

type Theme = "light" | "dark" | "system";
const THEMES: { key: Theme; label: string; Icon: typeof Sun }[] = [
  { key: "light", label: "Light", Icon: Sun },
  { key: "dark", label: "Dark", Icon: Moon },
  { key: "system", label: "System", Icon: Monitor },
];

function applyTheme(t: Theme) {
  const dark = t === "dark" || (t === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

function ThemeSwitcher({ showLabels = false }: { showLabels?: boolean }) {
  const [theme, setTheme] = useState<Theme>("dark");
  useEffect(() => {
    let saved: Theme = "dark";
    try {
      const v = localStorage.getItem("theme");
      if (v === "light" || v === "dark" || v === "system") saved = v;
    } catch {
      /* storage unavailable */
    }
    setTheme(saved);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      try {
        if (localStorage.getItem("theme") === "system") applyTheme("system");
      } catch {
        /* ignore */
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const choose = (t: Theme) => {
    setTheme(t);
    applyTheme(t);
    try {
      localStorage.setItem("theme", t);
    } catch {
      /* theme still switches for this visit */
    }
  };
  return (
    <div role="radiogroup" aria-label="Colour theme" className="inline-flex rounded-lg border border-line bg-surface p-0.5">
      {THEMES.map(({ key, label, Icon }) => (
        <button
          key={key}
          role="radio"
          aria-checked={theme === key}
          title={`${label} theme`}
          onClick={() => choose(key)}
          className={clsx("flex items-center gap-1.5 rounded-md px-2 py-1 text-xs transition", theme === key ? "bg-surface-2 text-ink" : "text-muted hover:text-ink")}
        >
          <Icon size={14} />
          <span className={showLabels ? "" : "sr-only"}>{label}</span>
        </button>
      ))}
    </div>
  );
}

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <Image src="/logo.png" alt="CardScope India" width={28} height={28} className="h-7 w-7 rounded-md ring-1 ring-line/40" priority />
          CardScope <span className="text-muted font-normal">India</span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={clsx("rounded-md px-3 py-1.5 text-sm transition", path.startsWith(n.href) ? "bg-surface-2 text-ink" : "text-muted hover:text-ink")}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <div className="hidden sm:block"><ThemeSwitcher /></div>
          <button className="rounded-lg p-2 text-muted lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line bg-bg px-4 py-2 lg:hidden" aria-label="Mobile">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="block rounded-md px-2 py-2.5 text-sm hover:bg-surface-2">
              {n.label}
            </Link>
          ))}
          <div className="flex items-center justify-between border-t border-line px-2 py-3">
            <span className="text-sm text-muted">Theme</span>
            <ThemeSwitcher showLabels />
          </div>
        </nav>
      )}
    </header>
  );
}

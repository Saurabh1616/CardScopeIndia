"use client";

import { useState } from "react";
import clsx from "clsx";

/**
 * Official card image, loaded directly from the issuer's website (not re-hosted).
 * If the issuer blocks hot-linking or the URL changes, `fallback` (the illustration) is shown instead.
 */
export function CardImage({ src, alt, credit, fallback, className, showCredit = true }: { src: string; alt: string; credit?: string; fallback: React.ReactNode; className?: string; showCredit?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  return (
    <figure className={clsx("relative w-full", className)}>
      <div className="relative grid aspect-[1.586] w-full place-items-center overflow-hidden rounded-xl bg-surface-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="h-full w-full object-contain p-1" />
      </div>
      {showCredit && credit && <figcaption className="mt-1 text-right text-[10px] text-muted">Image: {credit}</figcaption>}
    </figure>
  );
}

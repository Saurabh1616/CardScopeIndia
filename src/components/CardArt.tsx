import { bankBySlug } from "@/data/banks";
import type { CreditCard } from "@/lib/types";
import clsx from "clsx";
import { CardImage } from "./CardImage";

/** Illustrative card — not a depiction of the issued card. No logos or bank artwork are reproduced. */
function Illustration({ card, size = "md", className }: { card: CreditCard; size?: "sm" | "md" | "lg"; className?: string }) {
  const bank = bankBySlug(card.bankSlug);
  const color = bank?.color ?? "#334";
  const dark = card.tier === "super-premium" || card.tier === "premium";
  const short = card.name.replace(/Credit Card|Bank|\(.*?\)/g, "").replace(bank?.name ?? "", "").trim();
  const w = size === "sm" ? "w-28" : size === "lg" ? "w-full max-w-sm" : "w-full";
  return (
    <div
      role="img"
      aria-label={`Illustration of ${card.name} (not the actual card design)`}
      className={clsx("relative aspect-[1.586] overflow-hidden rounded-xl shadow-sm ring-1 ring-black/10", w, className)}
      style={{
        background: dark
          ? `linear-gradient(135deg, #0d0f14 0%, ${color} 140%)`
          : `linear-gradient(135deg, ${color} 0%, color-mix(in oklab, ${color} 55%, #0a0e16) 100%)`,
      }}
    >
      <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(80% 60% at 100% 0%, rgba(255,255,255,.35), transparent 60%)" }} />
      <div className={clsx("absolute inset-0 flex flex-col justify-between text-white", size === "sm" ? "p-2" : "p-4")}>
        <div className={clsx("font-medium opacity-80", size === "sm" ? "text-[7px]" : "text-[11px]")}>{bank?.name}</div>
        <div>
          <div className={clsx("rounded-sm bg-gradient-to-br from-amber-200 to-amber-500 opacity-80", size === "sm" ? "mb-1 h-2.5 w-3.5" : "mb-3 h-6 w-8")} />
          <div className={clsx("font-semibold leading-tight", size === "sm" ? "text-[8px]" : "text-sm")}>{short || card.name}</div>
          <div className={clsx("mt-0.5 opacity-70", size === "sm" ? "text-[6px]" : "text-[10px]")}>{card.networks.join(" · ")}</div>
        </div>
      </div>
      {size !== "sm" && <div className="absolute right-3 top-3 rounded bg-black/30 px-1.5 py-0.5 text-[9px] text-white/80">Illustration</div>}
    </div>
  );
}

export function CardArt(props: { card: CreditCard; size?: "sm" | "md" | "lg"; className?: string }) {
  const { card, size = "md", className } = props;
  const art = <Illustration {...props} />;
  if (!card.image) return art;
  const w = size === "sm" ? "w-28" : size === "lg" ? "w-full max-w-sm" : "w-full";
  return <CardImage src={card.image} alt={`${card.name} — official card image`} credit={bankBySlug(card.bankSlug)?.name} showCredit={size !== "sm"} fallback={art} className={clsx(w, className)} />;
}

"use client";

import { useState } from "react";

export function ProductImage({
  src,
  alt,
  fallbackLabel,
}: {
  src?: string | null;
  alt: string;
  fallbackLabel: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex size-full items-center justify-center bg-[radial-gradient(circle_at_50%_18%,rgba(217,175,163,0.35),transparent_34%),linear-gradient(180deg,#FFFDF8_0%,#EFE7D8_100%)]">
        <div className="flex size-28 items-center justify-center rounded-full border border-brand-rose/30 bg-parchment/70 shadow-[0_18px_50px_rgba(46,42,39,0.08)] sm:size-32">
          <span className="font-display text-6xl italic leading-none text-ink/25 sm:text-7xl">
            {fallbackLabel.charAt(0)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="size-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:scale-[1.04]"
    />
  );
}

"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import {
  getFragranceMatches,
  getScentProfile,
  type FragranceAnswers,
  type FragranceProduct,
} from "@/lib/fragrance-finder";
import { cn, formatSLE } from "@/lib/utils";

const STEPS = [
  {
    key: "scentFamily",
    eyebrow: "Scent family",
    question: "Which fragrance world feels most like you?",
    options: ["Oud", "Floral", "Citrus", "Woody", "Musk"],
  },
  {
    key: "mood",
    eyebrow: "Mood",
    question: "What feeling should your perfume leave behind?",
    options: ["Elegant", "Romantic", "Bold", "Fresh"],
  },
  {
    key: "occasion",
    eyebrow: "Occasion",
    question: "Where will this scent follow you?",
    options: ["Daily", "Evening", "Gift", "Office"],
  },
  {
    key: "intensity",
    eyebrow: "Presence",
    question: "How close should the fragrance sit?",
    options: ["Light", "Moderate", "Strong"],
  },
] as const;

const BUDGET_OPTIONS: { label: string; value: FragranceAnswers["budget"] }[] = [
  { label: "Under SLE 300", value: "under-300" },
  { label: "SLE 300–600", value: "300-600" },
  { label: "SLE 600+", value: "600-plus" },
];

const INITIAL_ANSWERS: FragranceAnswers = {
  scentFamily: "Oud",
  mood: "Elegant",
  occasion: "Evening",
  intensity: "Moderate",
  budget: "300-600",
};

function lowestAvailableVariant(product: FragranceProduct) {
  return [...product.variants]
    .filter((variant) => variant.stock > 0)
    .sort((a, b) => a.price - b.price)[0];
}

export function FragranceFinderQuiz({ products }: { products: FragranceProduct[] }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<FragranceAnswers>(INITIAL_ANSWERS);
  const [showResults, setShowResults] = useState(false);
  const [pendingVariantId, setPendingVariantId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const matches = useMemo(() => getFragranceMatches(answers, products), [answers, products]);
  const profile = useMemo(() => getScentProfile(answers), [answers]);
  const isBudgetStep = step === STEPS.length;
  const progress = ((step + 1) / (STEPS.length + 1)) * 100;

  function choose(key: keyof FragranceAnswers, value: string) {
    setAnswers((current) => ({ ...current, [key]: value }));
  }

  function next() {
    if (isBudgetStep) {
      setShowResults(true);
      return;
    }
    setStep((current) => current + 1);
  }

  function back() {
    if (showResults) {
      setShowResults(false);
      return;
    }
    setStep((current) => Math.max(0, current - 1));
  }

  function addToBag(product: FragranceProduct) {
    const variant = lowestAvailableVariant(product);
    if (!variant) {
      toast.error("This fragrance is currently sold out");
      return;
    }

    setPendingVariantId(variant.id);
    startTransition(async () => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variantId: variant.id, quantity: 1 }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data?.error ?? "Could not add to bag");
        }
        toast.success("Added to your bag", { description: product.name });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setPendingVariantId(null);
      }
    });
  }

  if (showResults) {
    return (
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:px-12">
        <div className="mb-12 text-center">
          <p className="text-[11px] uppercase tracking-[0.45em] text-brand-gold">Your scent profile</p>
          <h1 className="mt-4 font-display text-5xl font-light text-ink sm:text-7xl">{profile}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-ink/60">
            You prefer {answers.mood.toLowerCase()}, {answers.scentFamily.toLowerCase()}-leaning fragrances for {answers.occasion.toLowerCase()} moments with {answers.intensity.toLowerCase()} presence.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {matches.map((product, index) => {
            const variant = lowestAvailableVariant(product);
            return (
              <article key={product.id} className="group rounded-t-[120px] border border-ink/10 bg-parchment-soft p-4 shadow-[0_24px_80px_rgba(46,42,39,0.08)]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-t-[100px] bg-parchment-deep">
                  {product.images[0] ? (
                    <img src={product.images[0]} alt={product.name} className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <div className="flex size-full items-center justify-center font-display text-8xl italic text-ink/15">{product.name.charAt(0)}</div>
                  )}
                  <span className="absolute left-4 top-4 rounded-full bg-parchment/85 px-3 py-1 text-[10px] uppercase tracking-[0.28em] text-ink/65 backdrop-blur-sm">Match {index + 1}</span>
                </div>
                <div className="space-y-4 px-1 pb-2 pt-6">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.34em] text-brand-gold">{product.category?.name ?? product.scentFamily}</p>
                    <h2 className="mt-2 font-display text-2xl font-light leading-tight text-ink">{product.name}</h2>
                  </div>
                  <p className="text-sm leading-6 text-ink/60">{product.reason}</p>
                  <div className="flex items-center justify-between border-t border-ink/10 pt-4">
                    <span className="font-display text-xl text-ink">{variant ? formatSLE(variant.price) : "Sold out"}</span>
                    <span className="text-[10px] uppercase tracking-[0.28em] text-ink/45">Score {product.score}</span>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/products/${product.slug}`} className="inline-flex flex-1 items-center justify-center rounded-full border border-ink/20 px-4 py-3 text-[10px] uppercase tracking-[0.24em] text-ink transition-colors hover:border-ink">
                      View
                    </Link>
                    <button type="button" onClick={() => addToBag(product)} disabled={!variant || (isPending && pendingVariantId === variant.id)} className="inline-flex flex-1 items-center justify-center rounded-full bg-ink px-4 py-3 text-[10px] uppercase tracking-[0.24em] text-parchment transition-colors hover:bg-brand-gold hover:text-ink disabled:opacity-50">
                      {isPending && pendingVariantId === variant?.id ? "Adding…" : "Add to bag"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-12 flex justify-center gap-3">
          <button type="button" onClick={back} className="rounded-full border border-ink/20 px-6 py-3 text-[11px] uppercase tracking-[0.28em] text-ink/70">Refine answers</button>
          <Link href="/products" className="rounded-full bg-brand-gold px-6 py-3 text-[11px] uppercase tracking-[0.28em] text-ink">Shop all</Link>
        </div>
      </section>
    );
  }

  const current = STEPS[step];

  return (
    <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:px-12">
      <div className="mb-12 text-center">
        <p className="text-[11px] uppercase tracking-[0.45em] text-brand-gold">Fragrance finder</p>
        <h1 className="mt-4 font-display text-5xl font-light text-ink sm:text-7xl">Find your scent</h1>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-ink/60">A soft, guided consultation for discovering perfumes that feel personal, elegant, and memorable.</p>
      </div>

      <div className="overflow-hidden rounded-[2rem] border border-ink/10 bg-parchment-soft p-6 shadow-[0_24px_80px_rgba(46,42,39,0.08)] sm:p-10">
        <div className="mb-10 h-1 rounded-full bg-ink/10">
          <div className="h-full rounded-full bg-brand-gold transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>

        {!isBudgetStep && current ? (
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-brand-gold">{current.eyebrow}</p>
            <h2 className="mt-4 font-display text-4xl font-light text-ink sm:text-5xl">{current.question}</h2>
            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {current.options.map((option) => {
                const key = current.key as keyof FragranceAnswers;
                const active = answers[key] === option;
                return (
                  <button key={option} type="button" onClick={() => choose(key, option)} className={cn("rounded-[1.5rem] border px-6 py-5 text-left font-display text-2xl transition-all", active ? "border-ink bg-ink text-parchment" : "border-ink/12 bg-parchment text-ink hover:border-brand-gold")}>
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-brand-gold">Budget</p>
            <h2 className="mt-4 font-display text-4xl font-light text-ink sm:text-5xl">What budget should we stay close to?</h2>
            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              {BUDGET_OPTIONS.map((option) => {
                const active = answers.budget === option.value;
                return (
                  <button key={option.value} type="button" onClick={() => choose("budget", option.value)} className={cn("rounded-[1.5rem] border px-6 py-5 text-left font-display text-2xl transition-all", active ? "border-ink bg-ink text-parchment" : "border-ink/12 bg-parchment text-ink hover:border-brand-gold")}>
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-10 flex items-center justify-between gap-3 border-t border-ink/10 pt-6">
          <button type="button" onClick={back} disabled={step === 0} className="rounded-full border border-ink/20 px-6 py-3 text-[11px] uppercase tracking-[0.28em] text-ink/70 disabled:opacity-30">Back</button>
          <button type="button" onClick={next} className="rounded-full bg-ink px-7 py-3 text-[11px] uppercase tracking-[0.28em] text-parchment transition-colors hover:bg-brand-gold hover:text-ink">{isBudgetStep ? "Reveal matches" : "Continue"}</button>
        </div>
      </div>
    </section>
  );
}

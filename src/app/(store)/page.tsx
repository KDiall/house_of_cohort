import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { ProductGrid } from "@/components/store/ProductGrid";
import { Hero } from "@/components/store/Hero";
import { NotesMarquee } from "@/components/store/NotesMarquee";
import { EditorialQuote } from "@/components/store/EditorialQuote";
import { CategoryShowcase } from "@/components/store/CategoryShowcase";
import { EditorialSplit } from "@/components/store/EditorialSplit";
import { Newsletter } from "@/components/store/Newsletter";
import { Reveal } from "@/components/motion/Reveal";

export const revalidate = 60;

async function loadHomepageData() {
  const [featured, categories] = await Promise.all([
    prisma.product.findMany({
      where: { isFeatured: true, isActive: true },
      include: {
        variants: { select: { price: true, stock: true } },
        category: { select: { name: true, image: true } },
      },
      take: 8,
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  return {
    featured: featured.map((product) => ({
      ...product,
      images:
        product.images.length > 0
          ? product.images
          : product.category?.image
            ? [product.category.image]
            : [],
    })),
    categories,
  };
}

export default async function HomePage() {
  const { featured, categories } = await loadHomepageData();

  return (
    <>
      <Hero />

      <NotesMarquee />

      {/* Featured */}
      <section className="bg-parchment py-24 lg:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <Reveal className="mb-16 flex flex-col items-baseline justify-between gap-6 sm:flex-row">
            <div>
              <p className="text-[10px] uppercase tracking-[0.5em] text-brand-rose">
                Chapter I · Selected
              </p>
              <h2 className="mt-3 font-display text-[clamp(2.4rem,5vw,4rem)] font-light leading-[0.95] tracking-[-0.01em] text-ink">
                A short list of <em className="italic text-brand-rose">favorites</em>
              </h2>
            </div>
            <Link
              href="/products"
              className="group flex items-center gap-3 text-[11px] uppercase tracking-[0.32em] text-ink/70 transition-colors hover:text-ink"
            >
              View all fragrances
              <span className="inline-block h-px w-10 bg-ink/40 transition-all duration-500 group-hover:w-14 group-hover:bg-brand-rose" />
            </Link>
          </Reveal>

          <ProductGrid
            products={featured}
            emptyMessage="The next chapter arrives soon."
          />
        </div>
      </section>

      <EditorialQuote />

      <section className="relative overflow-hidden bg-parchment-deep py-24 lg:py-32">
        <div className="absolute left-8 top-8 hidden size-40 rounded-full bg-brand-rose/20 blur-3xl lg:block" />
        <div className="absolute bottom-8 right-8 hidden size-56 rounded-full bg-brand-moss/20 blur-3xl lg:block" />
        <Reveal className="relative mx-auto max-w-4xl px-5 text-center sm:px-8">
          <p className="text-[10px] uppercase tracking-[0.5em] text-brand-rose">
            Personal consultation
          </p>
          <h2 className="mt-5 font-display text-[clamp(2.4rem,5vw,4.4rem)] font-light leading-[0.98] tracking-[-0.01em] text-ink">
            Not sure what suits you?
            <br />
            <em className="italic text-ink-soft">Take the fragrance finder.</em>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-ink/65">
            Answer a few soft questions about mood, occasion, intensity, and
            budget. We will reveal three perfumes chosen for your scent profile.
          </p>
          <Link
            href="/fragrance-finder"
            className="mt-9 inline-flex rounded-full bg-ink-soft px-8 py-4 text-[11px] uppercase tracking-[0.32em] text-parchment transition-colors hover:bg-brand-rose hover:text-ink"
          >
            Find My Scent
          </Link>
        </Reveal>
      </section>

      <CategoryShowcase categories={categories} />

      <EditorialSplit />

      <Newsletter />
    </>
  );
}

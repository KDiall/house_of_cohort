import { FragranceFinderQuiz } from "@/components/store/FragranceFinderQuiz";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Find Your Scent | House of Cohort",
  description: "Take the House of Cohort fragrance finder quiz and discover your best perfume matches.",
};

export default async function FragranceFinderPage() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      images: true,
      scentFamily: true,
      mood: true,
      occasion: true,
      intensity: true,
      category: { select: { name: true } },
      variants: {
        select: { id: true, size: true, price: true, stock: true },
        orderBy: { price: "asc" },
      },
    },
  });

  return <FragranceFinderQuiz products={products} />;
}

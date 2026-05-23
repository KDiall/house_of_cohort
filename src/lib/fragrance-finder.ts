export type FragranceAnswers = {
  scentFamily: string;
  mood: string;
  occasion: string;
  intensity: string;
  budget: "under-300" | "300-600" | "600-plus";
};

export type FragranceProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  images: string[];
  scentFamily: string | null;
  mood: string | null;
  occasion: string | null;
  intensity: string | null;
  category?: { name: string } | null;
  variants: { id: string; size: string; price: number; stock: number }[];
};

export type FragranceMatch = FragranceProduct & {
  score: number;
  reason: string;
};

function lowestPrice(product: FragranceProduct) {
  if (product.variants.length === 0) return Number.POSITIVE_INFINITY;
  return product.variants.reduce(
    (min, variant) => (variant.price < min ? variant.price : min),
    product.variants[0].price,
  );
}

function isWithinBudget(price: number, budget: FragranceAnswers["budget"]) {
  if (budget === "under-300") return price <= 30000;
  if (budget === "300-600") return price >= 30000 && price <= 60000;
  return price >= 60000;
}

function profileName(answers: FragranceAnswers) {
  if (answers.scentFamily === "Oud") return "Oud Connoisseur";
  if (answers.mood === "Fresh") return "Fresh Signature";
  if (answers.mood === "Romantic") return "Romantic Bloom";
  if (answers.occasion === "Evening") return "Golden Evening";
  return "Everyday Elegance";
}

function reasonFor(product: FragranceProduct, answers: FragranceAnswers) {
  const matches = [
    product.scentFamily === answers.scentFamily && answers.scentFamily,
    product.mood === answers.mood && answers.mood.toLowerCase(),
    product.occasion === answers.occasion && `${answers.occasion.toLowerCase()} wear`,
    product.intensity === answers.intensity && `${answers.intensity.toLowerCase()} intensity`,
  ].filter(Boolean);

  if (matches.length === 0) {
    return "A refined alternative from our perfume archive with a balanced signature.";
  }

  return `Matches your ${matches.join(", ")} preference${matches.length > 1 ? "s" : ""}.`;
}

export function getScentProfile(answers: FragranceAnswers) {
  return profileName(answers);
}

export function getFragranceMatches(
  answers: FragranceAnswers,
  products: FragranceProduct[],
): FragranceMatch[] {
  return products
    .map((product) => {
      const price = lowestPrice(product);
      const score =
        (product.scentFamily === answers.scentFamily ? 4 : 0) +
        (product.mood === answers.mood ? 3 : 0) +
        (product.occasion === answers.occasion ? 3 : 0) +
        (product.intensity === answers.intensity ? 2 : 0) +
        (isWithinBudget(price, answers.budget) ? 2 : 0);

      return {
        ...product,
        score,
        reason: reasonFor(product, answers),
      };
    })
    .sort((a, b) => b.score - a.score || lowestPrice(a) - lowestPrice(b))
    .slice(0, 3);
}

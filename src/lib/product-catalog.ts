export type StorefrontProduct = {
  id: string;
  name: string;
  category: string;
  /** Admin-set product code (used for reselling); empty if none. */
  productCode: string;
  price: number;
  originalPrice: number | null;
  tokenPrice: number | null;
  rewardTokens: number;
  /** Reselling commission per unit (admin sets); 0 when hidden or not set. */
  resellCommission: number;
  description: string;
  images: string[];
};

export type StorefrontProductPage = {
  products: StorefrontProduct[];
  nextPage: number | null;
};

export async function fetchStorefrontProduct(id: string, signal: AbortSignal): Promise<StorefrontProduct | null> {
  const response = await fetch(`/api/products/${encodeURIComponent(id)}`, { cache: "no-store", signal });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("প্রোডাক্টের তথ্য লোড করা যায়নি।");
  return response.json();
}

export function formatProductPrice(amount: number) {
  return `৳${amount.toLocaleString("bn-BD", { maximumFractionDigits: 2 })}`;
}

export function formatTokens(amount: number) {
  return `${amount.toLocaleString("bn-BD")} টোকেন`;
}

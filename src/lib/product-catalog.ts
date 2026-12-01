<<<<<<< HEAD
export type StorefrontProduct = {
=======
﻿export type StorefrontProduct = {
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number | null;
<<<<<<< HEAD
  tokenPrice: number | null;
  rewardTokens: number;
=======
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
  description: string;
  images: string[];
};

export type StorefrontProductPage = {
  products: StorefrontProduct[];
  nextPage: number | null;
};
<<<<<<< HEAD

export async function fetchStorefrontProduct(id: string, signal: AbortSignal): Promise<StorefrontProduct | null> {
  const response = await fetch(`/api/products/${encodeURIComponent(id)}`, { cache: "no-store", signal });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("প্রোডাক্টের তথ্য লোড করা যায়নি।");
  return response.json();
}
=======
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5

export function formatProductPrice(amount: number) {
  return `৳${amount.toLocaleString("bn-BD", { maximumFractionDigits: 2 })}`;
}

export function formatTokens(amount: number) {
  return `${amount.toLocaleString("bn-BD")} টোকেন`;
}

import { z } from "zod";
import { backendApiUrl } from "./backend-url";
import type { StorefrontProduct, StorefrontProductPage } from "./product-catalog";

const productIdPattern = /^[a-f0-9]{24}$/i;
const imageUrl = z.url({ protocol: /^https?$/ });
const productRecord = z.object({
  _id: z.string().regex(productIdPattern),
  name: z.string().trim().min(1),
  discription: z.string().trim().nullish(),
  catagory: z.string().trim().nullish(),
  productCode: z.string().trim().nullish(),
  orginalPrice: z.number().nonnegative().nullish(),
  discountPrice: z.number().nonnegative().nullish(),
  price: z.number().nonnegative().nullish(),
  tokenPrice: z.number().int().positive().nullish(),
  rewardTokens: z.number().nonnegative().nullish(),
  resellCommission: z.number().nonnegative().nullish(),
  image: z.array(z.unknown()).nullish(),
  status: z.string(),
});

const productList = z.object({
  success: z.literal(true),
  meta: z.object({ page: z.number().int().positive(), limit: z.number().int().positive(), total: z.number().int().nonnegative() }),
  data: z.array(z.unknown()),
});

const detail = z.object({ success: z.literal(true), data: productRecord });

function toProduct(product: z.infer<typeof productRecord>, includeTokens: boolean): StorefrontProduct | null {
  const price = product.discountPrice ?? product.orginalPrice ?? product.price;
  if (product.status !== "active" || price == null) return null;

  const images = new Set<string>();
  for (const value of product.image ?? []) {
    const url = imageUrl.safeParse(value);
    if (url.success) images.add(url.data);
  }
  return {
    id: product._id,
    name: product.name,
    category: product.catagory ?? "",
    productCode: product.productCode ?? "",
    description: product.discription ?? "",
    originalPrice: product.orginalPrice ?? product.price ?? null,
    price,
    tokenPrice: includeTokens ? (product.tokenPrice ?? null) : null,
    rewardTokens: includeTokens ? (product.rewardTokens ?? 0) : 0,
    // Admin-set reselling income per unit; shown to the same members who see tokens.
    resellCommission: includeTokens ? (product.resellCommission ?? 0) : 0,
    images: Array.from(images),
  };
}

function requestProducts(path: string, query?: URLSearchParams) {
  return fetch(backendApiUrl(path, query), { cache: "no-store", signal: AbortSignal.timeout(8000) });
}

export async function getStorefrontProducts(page: number, includeTokens = false, search = ""): Promise<StorefrontProductPage> {
  const query = new URLSearchParams({ page: String(page), limit: "9", status: "active" });
  const searchTerm = search.trim().slice(0, 80);
  if (searchTerm) query.set("searchTerm", searchTerm);
  const response = await requestProducts("/product", query);
  if (!response.ok) throw new Error("Product list unavailable");

  const { data, meta } = productList.parse(await response.json());
  if (meta.page !== page) throw new Error("Unexpected product page");

  const products = data.flatMap((row) => {
    const parsed = productRecord.safeParse(row);
    const product = parsed.success ? toProduct(parsed.data, includeTokens) : null;
    return product ? [product] : [];
  });
  return { products, nextPage: meta.page * meta.limit < meta.total ? page + 1 : null };
}

export async function getStorefrontProduct(id: string, includeTokens = false) {
  if (!productIdPattern.test(id)) return null;
  const response = await requestProducts(`/product/${id}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Product unavailable");

  const { data } = detail.parse(await response.json());
  return data._id.toLowerCase() === id.toLowerCase() ? toProduct(data, includeTokens) : null;
}

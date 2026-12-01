"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Baby, PackageOpen, RefreshCw, ShoppingCart, TriangleAlert } from "lucide-react";
import { m } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactElement } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { maxCartQuantity, type CheckoutReceipt } from "@/lib/checkout";
import { fetchStorefrontProduct, formatTokens, type StorefrontProduct, type StorefrontProductPage } from "@/lib/product-catalog";
import { cn } from "@/lib/utils";
import { checkoutDialog, dialog, number, price, primary, secondary, useCart } from "./cart";
import CartOrderForm from "./cart-order-form";
import CheckoutReceiptContent, { type OrderReceipt } from "./checkout-receipt";
import { Reveal, useWebsiteReducedMotion } from "./website-motion";

const layouts = {
  home: {
    grid: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
    sizes: "(min-width: 1280px) 292px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw",
    skeletons: ["flex", "hidden sm:flex", "hidden lg:flex", "hidden lg:flex"],
  },
  overview: {
    grid: "grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4",
    sizes: "(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw",
    skeletons: ["flex", "hidden sm:flex", "hidden xl:flex", "hidden xl:flex"],
  },
  catalog: {
    grid: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-5",
    sizes: "(min-width: 1440px) 330px, (min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
    skeletons: ["flex", "hidden sm:flex", "hidden lg:flex", "hidden xl:flex"],
  },
};

type ProductGridVariant = keyof typeof layouts;
const card = "min-w-0 flex-col overflow-hidden rounded-2xl border border-teal-900/10 bg-white shadow-sm";

async function fetchProducts(page: number, signal: AbortSignal): Promise<StorefrontProductPage> {
  const response = await fetch(`/api/products?page=${page}`, { signal, cache: "no-store" });
  if (!response.ok) throw new Error("Could not load products");
  return response.json();
}

function ProductImage({ src, alt, sizes, className }: {
  src?: string;
  alt: string;
  sizes: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div role={alt ? "img" : undefined} aria-label={alt ? `${alt} — ছবি নেই` : undefined} className="absolute inset-0 grid place-items-center bg-gradient-to-br from-emerald-50 to-amber-50">
        <Baby aria-hidden="true" className="size-1/4 max-h-12 max-w-12 text-teal-800/40" />
      </div>
    );
  }

  return <Image src={src} alt={alt} fill sizes={sizes} unoptimized referrerPolicy="no-referrer" className={className} onError={() => setFailed(true)} />;
}

function ProductGallery({ name, images }: Pick<StorefrontProduct, "name" | "images">) {
  const [selected, setSelected] = useState(0);
  const reduceMotion = useWebsiteReducedMotion();
  const currentImage = images[selected] ?? images[0];

  return (
    <div className="min-w-0">
      <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-teal-50">
        <m.div
          key={currentImage}
          className="absolute inset-0"
          animate={{ opacity: reduceMotion ? 1 : [0.72, 1] }}
          transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
        >
          <ProductImage src={currentImage} alt={name} sizes="(min-width: 640px) 460px, 90vw" className="object-contain" />
        </m.div>
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              aria-label={`${number(index + 1)} নম্বর ছবি দেখুন`}
              aria-pressed={image === currentImage}
              className="relative size-14 overflow-hidden rounded-lg border border-slate-300 bg-teal-50 motion-safe:transition-[border-color,box-shadow,transform] motion-safe:active:scale-95 aria-pressed:border-teal-700 aria-pressed:ring-1 aria-pressed:ring-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              onClick={() => setSelected(index)}
            >
              <ProductImage src={image} alt="" sizes="56px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductPrice({ item }: { item: Pick<StorefrontProduct, "price" | "originalPrice"> }) {
  const { originalPrice, price: salePrice } = item;
  const hasDiscount = originalPrice != null && originalPrice > salePrice;
<<<<<<< HEAD
=======

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 tabular-nums">
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <span className="whitespace-nowrap text-xl font-bold leading-snug text-teal-950 sm:text-2xl">
          <span className="sr-only">{hasDiscount ? "বিক্রয়মূল্য " : "দাম "}</span>
          {price(salePrice)}
        </span>
        {hasDiscount && (
          <span className="whitespace-nowrap text-sm text-slate-600">
            <span className="sr-only">মূল দাম </span>
            <del className="decoration-slate-500">{price(originalPrice)}</del>
          </span>
        )}
      </div>
      {hasDiscount && (
        <span className="max-w-full rounded-full bg-emerald-50 px-2.5 py-1 text-center text-xs font-semibold leading-snug text-emerald-900 ring-1 ring-inset ring-emerald-100">
          {price(originalPrice - salePrice)} সাশ্রয়
        </span>
      )}
    </div>
  );
}

function ProductDetails({ item, children }: { item: StorefrontProduct; children: ReactElement }) {
  const { cart, addProduct } = useCart();
  const quantity = cart[item.id]?.quantity ?? 0;
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 tabular-nums">
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <span className="whitespace-nowrap text-xl font-bold leading-snug text-teal-950 sm:text-2xl">
          <span className="sr-only">{hasDiscount ? "বিক্রয়মূল্য " : "দাম "}</span>
          {price(salePrice)}
        </span>
        {hasDiscount && (
          <span className="whitespace-nowrap text-sm text-rose-700">
            <span className="sr-only">মূল দাম </span>
            <del className="decoration-rose-500">{price(originalPrice)}</del>
          </span>
        )}
      </div>
      {hasDiscount && (
        <span className="max-w-full rounded-full bg-emerald-50 px-2.5 py-1 text-center text-xs font-semibold leading-snug text-emerald-900 ring-1 ring-inset ring-emerald-100">
          {price(originalPrice - salePrice)} সাশ্রয়
        </span>
      )}
    </div>
  );
}

function ProductTokens({ item }: { item: StorefrontProduct }) {
  if (item.tokenPrice === null && item.rewardTokens === 0) return null;
  return (
    <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-teal-800">
      {item.tokenPrice !== null && <span>টোকেন মূল্য {formatTokens(item.tokenPrice)}</span>}
      {item.rewardTokens > 0 && <span>রিওয়ার্ড {formatTokens(item.rewardTokens)}</span>}
    </p>
  );
}

function ProductDetails({ item, children, requireAccount }: { item: StorefrontProduct; children: ReactElement; requireAccount: boolean }) {
  const { cart, addProduct } = useCart();
  const [open, setOpen] = useState(false);
  const [orderItem, setOrderItem] = useState<StorefrontProduct>();
  const [quantity, setQuantity] = useState(1);
  const [starting, setStarting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<OrderReceipt>();
  const startingCheckout = useRef(false);
  const title = useRef<HTMLHeadingElement>(null);
  const { data: product, isFetching, isError, refetch } = useQuery({
    queryKey: ["storefront-product", item.id],
    queryFn: ({ signal }) => fetchStorefrontProduct(item.id, signal),
    enabled: open,
    refetchOnMount: "always",
    networkMode: "always",
    retry: false,
  });
  const cartQuantity = cart[item.id]?.quantity ?? 0;

  useEffect(() => {
    if (open) title.current?.focus({ preventScroll: true });
  }, [open, orderItem, receipt]);

  function changeOpen(next: boolean) {
    if (busy || startingCheckout.current) return;
    setOpen(next);
    if (!next) {
      setOrderItem(undefined);
      setReceipt(undefined);
    }
  }

  async function beginOrder() {
    if (startingCheckout.current) return;
    startingCheckout.current = true;
    setStarting(true);
    try {
      const result = await refetch();
      if (!result.isError && result.data) {
        setQuantity(1);
        setOrderItem(result.data);
      }
    } finally {
      startingCheckout.current = false;
      setStarting(false);
    }
  }

  function completeOrder(order: CheckoutReceipt, account: boolean) {
    setReceipt({ order, account });
  }

  const quantityButton = cn(secondary, "size-11 shrink-0 px-0 disabled:opacity-50");

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
<<<<<<< HEAD
      <DialogContent lang="bn" closeLabel={orderItem ? "অর্ডার ফর্ম বন্ধ করুন" : "বিস্তারিত বন্ধ করুন"} className={cn(
        dialog,
        orderItem && !receipt && checkoutDialog,
        (busy || starting) && "[&>button]:hidden",
      )}>
        {receipt ? (
          <CheckoutReceiptContent receipt={receipt} titleRef={title} />
        ) : orderItem ? (
          <>
            <header className="shrink-0 border-b border-slate-200 bg-white px-4 pb-3 pt-4 pr-12 sm:px-6 sm:pr-12">
              <DialogTitle ref={title} tabIndex={-1} className="text-xl leading-snug focus:outline-none">সরাসরি অর্ডার</DialogTitle>
              <DialogDescription className="mt-1 text-sm text-slate-600">পরিমাণ যাচাই করে ডেলিভারি তথ্য দিন।</DialogDescription>
            </header>
            <CartOrderForm
              summary={
                <section aria-label="অর্ডারের সারাংশ" className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold [overflow-wrap:anywhere]">{orderItem.name}</p>
                      <p className="text-sm text-slate-600">একক মূল্য {price(orderItem.price)}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button type="button" aria-label="পরিমাণ একটি কমান" className={quantityButton} disabled={busy || quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button>
                      <span aria-live="polite" className="min-w-5 text-center tabular-nums">{number(quantity)}</span>
                      <button type="button" aria-label="পরিমাণ একটি বাড়ান" className={quantityButton} disabled={busy || quantity >= maxCartQuantity} onClick={() => setQuantity((value) => Math.min(maxCartQuantity, value + 1))}>+</button>
                    </div>
                  </div>
                  <p className="flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-3 font-semibold">
                    <span>পণ্যের নগদ মূল্য</span>
                    <span className="text-teal-900">{price(orderItem.price * quantity)}</span>
                  </p>
                </section>
              }
              items={[{ id: orderItem.id, tokenPrice: orderItem.tokenPrice, rewardTokens: orderItem.rewardTokens, quantity }]}
              total={orderItem.price * quantity}
              requireAccount={requireAccount}
              backLabel="প্রোডাক্টে ফিরুন"
              onBack={() => setOrderItem(undefined)}
              onBusyChange={setBusy}
              onCompleted={completeOrder}
            />
          </>
        ) : (
          <>
            <DialogTitle ref={title} tabIndex={-1} className="pr-6 leading-snug focus:outline-none [overflow-wrap:anywhere]">{product?.name ?? item.name}</DialogTitle>
            <DialogDescription className={product?.description ? "whitespace-pre-line [overflow-wrap:anywhere]" : "sr-only"}>
              {product?.description || "প্রোডাক্টের ছবি ও দাম দেখুন।"}
            </DialogDescription>
            {isFetching && !starting ? (
              <p role="status" className="text-sm text-slate-600">প্রোডাক্টের তথ্য লোড হচ্ছে…</p>
            ) : isError ? (
              <>
                <p role="alert" className="text-sm text-red-700">প্রোডাক্টের বিস্তারিত লোড করা যায়নি।</p>
                <button type="button" className={secondary} onClick={() => void refetch()}>আবার চেষ্টা করুন</button>
              </>
            ) : product ? (
              <>
                <ProductGallery name={product.name} images={product.images} />
                <div className="rounded-xl border border-teal-100 bg-teal-50/50 px-3.5 py-3">
                  <ProductPrice item={product} />
                  <ProductTokens item={product} />
                </div>
                <div className="grid min-w-0 gap-2 sm:grid-cols-2">
                  <button type="button" className={cn(secondary, "disabled:opacity-60")} disabled={starting} onClick={() => addProduct(product)}>
                    কার্টে যোগ করুন{cartQuantity > 0 && ` (${number(cartQuantity)})`}
                  </button>
                  <button type="button" className={cn(primary, "disabled:opacity-60")} disabled={starting} onClick={() => void beginOrder()}>
                    {starting ? "যাচাই হচ্ছে…" : "এখনই অর্ডার করুন"}
                  </button>
                </div>
              </>
            ) : <p role="status" className="text-sm text-slate-600">এই প্রোডাক্টটি এখন পাওয়া যাচ্ছে না।</p>}
          </>
        )}
=======
      <DialogContent lang="bn" closeLabel="বিস্তারিত বন্ধ করুন" className={dialog}>
        <DialogTitle className="pr-6 leading-snug [overflow-wrap:anywhere]">{item.name}</DialogTitle>
        <DialogDescription className={item.description ? "whitespace-pre-line [overflow-wrap:anywhere]" : "sr-only"}>
          {item.description || "প্রোডাক্টের ছবি ও দাম দেখুন।"}
        </DialogDescription>
        <ProductGallery name={item.name} images={item.images} />
        <div className="rounded-xl border border-teal-100 bg-teal-50/50 px-3.5 py-3">
          <ProductPrice item={item} />
        </div>
        <button type="button" className={primary} onClick={() => addProduct(item)}>
          কার্টে যোগ করুন{quantity > 0 && ` (${number(quantity)})`}
        </button>
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
      </DialogContent>
    </Dialog>
  );
}

function ProductCard({ item, variant, delay, requireAccount }: { item: StorefrontProduct; variant: ProductGridVariant; delay: number; requireAccount: boolean }) {
  const { cart, addProduct } = useCart();
  const quantity = cart[item.id]?.quantity ?? 0;
  const Title = variant === "catalog" ? "h2" : "h3";
  const reduceMotion = useWebsiteReducedMotion();

  return (
    <Reveal as="li" delay={delay} className={`${card} group flex motion-safe:transition-shadow hover:shadow-md focus-within:shadow-md`}>
      <div className="relative aspect-[3/2] overflow-hidden bg-gradient-to-br from-emerald-50 to-amber-50">
        <ProductImage
          key={item.images[0]}
          src={item.images[0]}
          alt={item.name}
          sizes={layouts[variant].sizes}
          className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:[@media(hover:hover)]:group-hover:scale-[1.025]"
        />
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {item.category && <p className="text-sm font-semibold text-teal-800 [overflow-wrap:anywhere]">{item.category}</p>}
        <Title className="mt-1 min-w-0 text-lg font-bold leading-snug [overflow-wrap:anywhere]">{item.name}</Title>
        <div className="mt-auto pt-3.5">
          <div className="border-t border-slate-100 pt-3">
            <ProductPrice item={item} />
<<<<<<< HEAD
            <ProductTokens item={item} />
=======
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pt-3">
          <button
            type="button"
            aria-label={`${item.name} কার্টে যোগ করুন${quantity > 0 ? ` (${number(quantity)})` : ""}`}
            className={cn(primary, "grow-[2] gap-1.5 whitespace-nowrap px-1.5 motion-safe:transition-[background-color,transform] motion-safe:active:scale-[0.98]")}
            onClick={() => addProduct(item)}
          >
            <ShoppingCart aria-hidden="true" className="hidden size-3.5 shrink-0 min-[380px]:block sm:hidden" />
            <span>
              কার্টে যোগ করুন
              {quantity > 0 && (
                <>
                  {" "}
                  <m.span
                    key={quantity}
                    className="inline-block tabular-nums"
                    animate={{ scale: reduceMotion ? 1 : [1, 1.16, 1] }}
                    transition={{ duration: reduceMotion ? 0 : 0.28, ease: "easeOut" }}
                  >
                    ({quantity > 99 ? "৯৯+" : number(quantity)})
                  </m.span>
                </>
              )}
            </span>
          </button>
          <ProductDetails item={item} requireAccount={requireAccount}>
            <button type="button" className={cn(secondary, "grow whitespace-nowrap px-1.5 motion-safe:transition-[background-color,transform] motion-safe:active:scale-[0.98]")} aria-label={`${item.name} বিস্তারিত দেখুন`}>
              বিস্তারিত দেখুন
            </button>
          </ProductDetails>
        </div>
      </div>
    </Reveal>
  );
}

function ProductSkeleton({ variant }: { variant: ProductGridVariant }) {
  const layout = layouts[variant];

  return (
    <>
      <p role="status" className="sr-only">প্রোডাক্ট লোড হচ্ছে।</p>
      <div aria-hidden="true" className={layout.grid}>
        {layout.skeletons.map((visibility, index) => (
          <div key={index} className={`${card} ${visibility}`}>
            <div className="aspect-[3/2] bg-teal-100/60 motion-safe:animate-pulse" />
            <div className="space-y-3 p-4 motion-safe:animate-pulse sm:p-5">
              <div className="h-3 w-20 rounded bg-slate-200" />
              <div className="h-5 w-1/2 rounded bg-slate-200" />
              <div className="border-t border-slate-100 pt-3">
                <div className="h-6 w-16 rounded bg-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="h-11 rounded-xl bg-teal-100" />
                <div className="h-11 rounded-xl bg-slate-100" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function CatalogMessage({ onRetry }: { onRetry?: () => void }) {
  const Icon = onRetry ? TriangleAlert : PackageOpen;

  return (
    <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-teal-900/20 bg-slate-50/70 px-4 py-8 text-center">
      <div className={`mb-3 grid size-12 place-items-center rounded-xl ${onRetry ? "bg-amber-100 text-amber-800" : "bg-teal-100 text-teal-800"}`}>
        <Icon aria-hidden="true" className="size-6" />
      </div>
      <div role={onRetry ? "alert" : "status"}>
        <h3 className="text-lg font-bold">
          {onRetry ? "প্রোডাক্ট লোড করা যায়নি" : "কোনো প্রোডাক্ট পাওয়া যায়নি"}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          {onRetry ? "ক্যাটালগ দেখতে আবার চেষ্টা করুন।" : "নতুন প্রোডাক্ট যোগ হলে এখানে দেখা যাবে।"}
        </p>
      </div>
      {onRetry && (
        <button type="button" className={`${secondary} mt-4`} onClick={onRetry}>
          <RefreshCw aria-hidden="true" className="size-4" />
          আবার চেষ্টা করুন
        </button>
      )}
    </div>
  );
}

export default function ProductGrid({ variant = "home", requireAccount = false }: { variant?: ProductGridVariant; requireAccount?: boolean }) {
  const {
    data, isPending, isError, isFetching, hasNextPage, isFetchingNextPage,
    isFetchNextPageError, fetchNextPage, refetch,
  } = useInfiniteQuery({
    queryKey: ["storefront-products"],
    queryFn: ({ pageParam, signal }) => fetchProducts(pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: false,
    networkMode: "always",
  });
  const items = new Map<string, StorefrontProduct>();
  for (const page of data?.pages ?? []) {
    for (const item of page.products) items.set(item.id, item);
  }
  const isOverview = variant === "overview";
  const allProducts = Array.from(items.values());
  const products = isOverview ? allProducts.slice(0, 4) : allProducts;

  return (
    <section id="product-list" aria-label="প্রোডাক্ট তালিকা" className="scroll-mt-24">
      {isPending || (!data && isFetching) ? (
        <ProductSkeleton variant={variant} />
      ) : isError && !data ? (
        <CatalogMessage onRetry={() => void refetch()} />
      ) : products.length === 0 ? (
        <CatalogMessage />
      ) : (
        <ul role="list" className={layouts[variant].grid}>
          {products.map((item, index) => <ProductCard key={item.id} item={item} variant={variant} requireAccount={requireAccount} delay={(index % 4) * 0.04} />)}
        </ul>
      )}
      {!isOverview && hasNextPage && (
        <div className="mt-6 text-center">
          {isFetchNextPageError && <p role="alert" className="mb-3 text-sm text-red-700">পরের প্রোডাক্টগুলো লোড করা যায়নি।</p>}
          <button type="button" className={`${secondary} disabled:opacity-60`} disabled={isFetching} onClick={() => void fetchNextPage()}>
            {isFetchingNextPage ? "লোড হচ্ছে…" : isFetchNextPageError ? "আবার চেষ্টা করুন" : "আরও প্রোডাক্ট দেখুন"}
          </button>
        </div>
      )}
    </section>
  );
}

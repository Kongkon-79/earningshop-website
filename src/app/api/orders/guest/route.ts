import { submitCheckout } from "@/lib/checkout-api";

export function POST(request: Request) {
  return submitCheckout(request);
}

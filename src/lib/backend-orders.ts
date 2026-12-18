import { z } from "zod";
import { backendApiUrl } from "./backend-url";
import { checkoutReceipt, deliveryCharges, paymentMethods, tokenBalance, type CheckoutInput } from "./checkout";

export function orderRequest(path: string, options?: {
  accessToken?: string;
  body?: CheckoutInput;
  query?: URLSearchParams;
}) {
  return fetch(backendApiUrl(path, options?.query), {
    method: options?.body ? "POST" : "GET",
    headers: {
      ...(options?.body ? { "Content-Type": "application/json" } : {}),
      ...(options?.accessToken ? { Authorization: "Bearer " + options.accessToken } : {}),
    },
    body: options?.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(options?.body ? 15000 : 8000),
  });
}

export const orderData = z.object({ success: z.literal(true), data: z.unknown() });

async function readOption<T>(path: string, schema: z.ZodType<T>, accessToken?: string): Promise<T | null> {
  try {
    const response = await orderRequest(path, { accessToken });
    if (!response.ok) return null;
    return schema.parse(orderData.parse(await response.json()).data);
  } catch {
    return null;
  }
}

export function getOrderPaymentMethods() {
  return readOption("/order/payment-methods", paymentMethods);
}

export function getDeliveryCharges() {
  return readOption("/order/delivery-charges", deliveryCharges);
}

export async function getOrderTokenBalance(accessToken: string) {
  const balance = await readOption("/order/tokens/balance", tokenBalance, accessToken);
  return balance?.tokenBalance ?? null;
}

export async function createBackendOrder(input: CheckoutInput, accessToken?: string) {
  const { checkoutId, senderPhone, transactionId, deliveryZone, ...common } = input;
  const method = common.paymentMethod;
  const body = {
    ...common,
    ...(deliveryZone ? { deliveryZone } : {}),
    ...(method === "token"
      ? { checkoutId }
      : method !== "cod" ? { senderPhone, transactionId } : {}),
  };

  const response = await orderRequest(accessToken ? "/order" : "/order/guest", { accessToken, body });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = z.object({ message: z.string() }).safeParse(payload);
    return { ok: false as const, status: response.status, message: error.data?.message };
  }
  return { ok: true as const, receipt: checkoutReceipt.parse(orderData.parse(payload).data) };
}

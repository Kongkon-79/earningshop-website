import type { CheckoutInput } from "./checkout";

const attempts = new Map<string, string>();
const uuid = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

export async function getTokenCheckoutAttempt(userId: string, order: CheckoutInput) {
  const draft = JSON.stringify({
    ...order,
    items: [...order.items].sort((left, right) => left.productId.localeCompare(right.productId)),
  });
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(draft));
  const fingerprint = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const key = "earningshop:token-checkout:" + userId + ":" + fingerprint;
  let previous = attempts.get(key);
  try {
    previous = sessionStorage.getItem(key) ?? previous;
  } catch {
    // In-memory attempts also work when browser storage is unavailable.
  }
  const retryId = previous && uuid.test(previous) ? previous : undefined;
  const id = retryId ?? crypto.randomUUID();
  attempts.set(key, id);
  try {
    sessionStorage.setItem(key, id);
  } catch {}

  return {
    id,
    isRetry: retryId !== undefined,
    finish() {
      attempts.delete(key);
      try {
        if (sessionStorage.getItem(key) === id) sessionStorage.removeItem(key);
      } catch {}
    },
  };
}

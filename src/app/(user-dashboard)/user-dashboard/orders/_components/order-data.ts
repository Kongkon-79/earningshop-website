import { z } from "zod";
import { orderData, orderRequest } from "@/lib/backend-orders";
import { checkoutReceipt, orderObjectId, orderPaymentStatus } from "@/lib/checkout";

const orderStatus = z.enum(["pending", "confirmed", "shipped", "delivered", "cancelled"]);
export type OrderStatus = z.infer<typeof orderStatus>;
export type OrderFilter = OrderStatus | "all";
export const ordersPerPage = 12;

const accountOrder = checkoutReceipt.extend({
  orderStatus,
  paymentStatus: orderPaymentStatus,
  senderPhone: z.string().nullish(),
  items: z.array(z.object({
    name: z.string(),
    quantity: z.number().int().positive(),
    unitPrice: z.number().nonnegative(),
    unitTokenPrice: z.number().int().positive().nullish(),
  })),
  customerName: z.string(),
  email: z.string(),
  phoneNumber: z.string(),
  deliveryAddress: z.string(),
  note: z.string().nullish(),
  deliveryZone: z.enum(["inside_dhaka", "outside_dhaka"]).nullish(),
  walletAmountUsed: z.number().nonnegative().default(0),
  walletServiceCharge: z.number().nonnegative().default(0),
  walletCredit: z.number().nonnegative().default(0),
  purchaseReward: z.number().nonnegative().default(0),
  expectedDeliveryDate: z.string().nullish(),
  createdAt: z.string().nullish(),
});

const orderList = orderData.extend({
  data: z.array(accountOrder),
  meta: z.object({ total: z.number().int().nonnegative() }),
});
const orderDetail = orderData.extend({ data: accountOrder });

async function readOrders<T>(path: string, accessToken: string, schema: z.ZodType<T>, query?: URLSearchParams) {
  try {
    const response = await orderRequest(path, { accessToken, query });
    if (!response.ok) return { ok: false as const, status: response.status };
    return { ok: true as const, result: schema.parse(await response.json()) };
  } catch {
    return { ok: false as const, status: 502 };
  }
}

export function readOrderFilter(value: unknown): OrderFilter {
  const status = orderStatus.safeParse(value);
  return status.success ? status.data : "all";
}

export function getMyOrders(accessToken: string, page: number, filter: OrderFilter) {
  const query = new URLSearchParams({ page: String(page), limit: String(ordersPerPage) });
  if (filter !== "all") query.set("status", filter);
  return readOrders("/order/me", accessToken, orderList, query);
}

export async function getMyOrder(accessToken: string, id: string) {
  if (!orderObjectId.safeParse(id).success) return { ok: false as const, status: 404 };
  const order = await readOrders(`/order/me/${id}`, accessToken, orderDetail);
  if (order.ok && order.result.data._id.toLowerCase() !== id.toLowerCase()) return { ok: false as const, status: 502 };
  return order;
}

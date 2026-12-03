import { prisma } from "@/lib/prisma";

export const DEFAULT_LARGE_ORDER_THRESHOLD = 24;

export async function getLargeOrderThreshold(): Promise<number> {
  if (!process.env.DATABASE_URL) return DEFAULT_LARGE_ORDER_THRESHOLD;
  try {
    const setting = await prisma.siteContent.findUnique({
      where: { key: "large_order_cookie_threshold" },
      select: { body: true },
    });
    const value = Number(setting?.body);
    return Number.isInteger(value) && value >= 1 && value <= 1000
      ? value
      : DEFAULT_LARGE_ORDER_THRESHOLD;
  } catch (error) {
    if (process.env.NODE_ENV === "production") throw error;
    console.warn("Large order setting unavailable; using default threshold.", error);
    return DEFAULT_LARGE_ORDER_THRESHOLD;
  }
}

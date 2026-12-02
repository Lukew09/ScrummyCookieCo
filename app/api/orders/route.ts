import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { MAX_CART_ITEMS, MAX_ITEM_QUANTITY } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { isCollectionSlotAvailable, ukTodayStart } from "@/lib/collection";

type RequestBody = {
  items?: unknown;
  collectionSlotId?: unknown;
  customer?: { name?: unknown; email?: unknown; comments?: unknown };
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ slots: [], schedulingConfigured: false });
  }

  try {
    const now = new Date();
    const slots = await prisma.collectionSlot.findMany({
      where: {
        isActive: true,
        date: { gte: ukTodayStart() },
        bookedCount: { lt: 1_000_000 },
        OR: [{ cutoffAt: null }, { cutoffAt: { gt: now } }],
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
      select: {
        id: true,
        date: true,
        startTime: true,
        endTime: true,
        capacity: true,
        bookedCount: true,
        isActive: true,
        cutoffAt: true,
      },
    });
    return NextResponse.json({
      slots: slots
        .filter((slot) => isCollectionSlotAvailable(slot, now))
        .map((slot) => ({
          id: slot.id,
          date: slot.date.toISOString().slice(0, 10),
          startTime: slot.startTime,
          endTime: slot.endTime,
          remaining: slot.capacity - slot.bookedCount,
        })),
      schedulingConfigured: true,
    });
  } catch (error) {
    console.error("Unable to load collection slots.", error);
    return NextResponse.json({ message: "Collection availability is temporarily unavailable." }, { status: 503 });
  }
}

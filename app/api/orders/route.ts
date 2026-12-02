import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { MAX_CART_ITEMS, MAX_ITEM_QUANTITY } from "@/lib/cart";
import { prisma } from "@/lib/prisma";

type RequestBody = {
  items?: unknown;
  collectionSlotId?: unknown;
  customer?: { name?: unknown; email?: unknown; comments?: unknown };
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function ukTodayStart() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return new Date(`${part("year")}-${part("month")}-${part("day")}T00:00:00.000Z`);
}

export async function GET() {
  const customerName = customer.name.trim();
  const customerEmail = customer.email.trim().toLowerCase();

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
        cutoffAt: true,
      },
    });
    return NextResponse.json({
      slots: slots
        .filter((slot) => slot.bookedCount < slot.capacity)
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

export async function POST(request: Request) {
  let body: RequestBody;
  try {
    const parsed: unknown = await request.json();
    if (!isRecord(parsed)) {
      return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
    }
    body = parsed as RequestBody;
  } catch {
    return NextResponse.json({ message: "Request must contain valid JSON." }, { status: 400 });
  }

  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > MAX_CART_ITEMS) {
    return NextResponse.json({ message: "Your basket must contain between 1 and 30 different products." }, { status: 400 });
  }

  const seen = new Set<string>();
  const requested: { slug: string; quantity: number }[] = [];
  for (const raw of body.items) {
    if (!isRecord(raw) || typeof raw.slug !== "string" || !Number.isInteger(raw.quantity)) {
      return NextResponse.json({ message: "One or more basket items are invalid." }, { status: 400 });
    }
    const { slug, quantity } = raw as { slug: string; quantity: number };
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || seen.has(slug) || quantity < 1 || quantity > MAX_ITEM_QUANTITY) {
      return NextResponse.json({ message: "Please check your basket quantities and try again." }, { status: 400 });
    }
    seen.add(slug);
    requested.push({ slug, quantity });
  }

  const customer = body.customer;
  if (!customer || typeof customer.name !== "string" || customer.name.trim().length < 2 || customer.name.length > 100) {
    return NextResponse.json({ message: "Please enter a valid name." }, { status: 400 });
  }
  if (typeof customer.email !== "string" || customer.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
    return NextResponse.json({ message: "Please enter a valid email address." }, { status: 400 });
  }
  if (customer.comments !== undefined && (typeof customer.comments !== "string" || customer.comments.length > 1000)) {
    return NextResponse.json({ message: "Your comments must be 1,000 characters or fewer." }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      mode: "demo",
      orderCreated: false,
      itemCount: requested.reduce((sum, item) => sum + item.quantity, 0),
      totalPence: null,
      message: "Your basket passed the demo checks. No submission was saved because the database and collection schedule are not configured.",
    });
  }

  if (typeof body.collectionSlotId !== "string" || body.collectionSlotId.length < 1 || body.collectionSlotId.length > 100) {
    return NextResponse.json({ message: "Please choose an available collection date and time." }, { status: 400 });
  }

  try {
    const orderNumber = "DEMO-" + randomUUID().slice(0, 8).toUpperCase();
    const order = await prisma.$transaction(async (tx) => {
      const now = new Date();
      const reserved = await tx.collectionSlot.updateMany({
        where: {
          id: body.collectionSlotId as string,
          isActive: true,
          date: { gte: ukTodayStart() },
          bookedCount: { lt: prisma.collectionSlot.fields.capacity },
          OR: [{ cutoffAt: null }, { cutoffAt: { gt: now } }],
        },
        data: { bookedCount: { increment: 1 } },
      });
      if (reserved.count !== 1) {
        throw new Error("COLLECTION_SLOT_UNAVAILABLE");
      }

      const products = await tx.product.findMany({
        where: { slug: { in: requested.map((item) => item.slug) }, isPublished: true, isArchived: false },
      });
      if (products.length !== requested.length) {
        throw new Error("PRODUCT_UNAVAILABLE");
      }
      const bySlug = new Map(products.map((product) => [product.slug, product]));
      return tx.order.create({
        data: {
          orderNumber,
          customerName,
          customerEmail,
          comments: typeof customer.comments === "string" ? customer.comments.trim() || null : null,
          status: "PENDING_REVIEW",
          isDemo: true,
          collectionSlotId: body.collectionSlotId as string,
          items: {
            create: requested.map((item) => {
              const product = bySlug.get(item.slug)!;
              return {
                productId: product.id,
                productSlug: product.slug,
                productName: product.name,
                quantity: item.quantity,
                unitPricePence: product.pricePence,
              };
            }),
          },
        },
        select: { orderNumber: true, items: { select: { quantity: true } } },
      });
    });

    return NextResponse.json({
      mode: "demo",
      orderCreated: true,
      orderNumber: order.orderNumber,
      itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      totalPence: null,
      message: `Demo submission ${order.orderNumber} has been saved for admin review and the selected collection capacity has been reserved. This is not an accepted order; no payment or collection has been arranged.`,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "COLLECTION_SLOT_UNAVAILABLE") {
      return NextResponse.json({ message: "That collection slot is no longer available. Please choose another time." }, { status: 409 });
    }
    if (error instanceof Error && error.message === "PRODUCT_UNAVAILABLE") {
      return NextResponse.json({ message: "A product is no longer available. Please refresh your basket." }, { status: 400 });
    }
    console.error("Unable to save demo submission.", error);
    return NextResponse.json({ message: "We couldn't save your demo submission. Please try again later." }, { status: 503 });
  }
}

import { NextResponse } from "next/server";
import type { CollectionPaymentMethod } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { MAX_CART_ITEMS, MAX_ITEM_QUANTITY } from "@/lib/cart";
import { calculateCookieDeals } from "@/lib/deals";
import { prisma } from "@/lib/prisma";
import { isCollectionSlotAvailable, ukTodayStart } from "@/lib/collection";
import { dispatchOrderEmails } from "@/lib/email";
import { expirePastCollectionOrders } from "@/lib/order-expiry";

type RequestBody = {
  items?: unknown;
  collectionSlotId?: unknown;
  paymentMethod?: unknown;
  customer?: { name?: unknown; email?: unknown; comments?: unknown };
};
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export async function GET() {
  if (!process.env.DATABASE_URL) return NextResponse.json({ slots: [], schedulingConfigured: false });
  try {
    await expirePastCollectionOrders();
    const now = new Date();
    const slots = await prisma.collectionSlot.findMany({
      where: { isActive: true, date: { gte: ukTodayStart() }, OR: [{ cutoffAt: null }, { cutoffAt: { gt: now } }] },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
      select: { id: true, date: true, startTime: true, endTime: true, capacity: true, bookedCount: true, isActive: true, cutoffAt: true },
    });
    return NextResponse.json({
      slots: slots.filter((slot) => isCollectionSlotAvailable(slot, now)).map((slot) => ({
        id: slot.id, date: slot.date.toISOString().slice(0, 10), startTime: slot.startTime,
        endTime: slot.endTime, remaining: slot.capacity - slot.bookedCount,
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
    if (!isRecord(parsed)) return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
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
  if (body.paymentMethod !== "CASH" && body.paymentMethod !== "CARD") {
    return NextResponse.json({ message: "Please choose cash or card payment on collection." }, { status: 400 });
  }
  const paymentMethod: CollectionPaymentMethod = body.paymentMethod === "CASH" ? "CASH" : "CARD";
  const itemCount = requested.reduce((sum, item) => sum + item.quantity, 0);
  const customerName = customer.name.trim();
  const customerEmail = customer.email.trim().toLowerCase();
  if (!process.env.DATABASE_URL) return NextResponse.json({ orderCreated: false, message: "Ordering is temporarily unavailable. Please try again later." }, { status: 503 });
  if (typeof body.collectionSlotId !== "string" || body.collectionSlotId.length < 1 || body.collectionSlotId.length > 100) {
    return NextResponse.json({ message: "Please choose an available collection date and time." }, { status: 400 });
  }

  try {
    const orderNumber = "SCR-" + randomUUID().slice(0, 8).toUpperCase();
    const order = await prisma.$transaction(async (tx) => {
      const now = new Date();
      const reserved = await tx.collectionSlot.updateMany({
        where: {
          id: body.collectionSlotId as string, isActive: true, date: { gte: ukTodayStart() },
          bookedCount: { lt: prisma.collectionSlot.fields.capacity },
          OR: [{ cutoffAt: null }, { cutoffAt: { gt: now } }],
        },
        data: { bookedCount: { increment: 1 } },
      });
      if (reserved.count !== 1) throw new Error("COLLECTION_SLOT_UNAVAILABLE");

      const products = await tx.product.findMany({
        where: { slug: { in: requested.map((item) => item.slug) }, isPublished: true, isArchived: false },
      });
      if (products.length !== requested.length) throw new Error("PRODUCT_UNAVAILABLE");
      const bySlug = new Map(products.map((product) => [product.slug, product]));
      const allPricesKnown = requested.every((item) => bySlug.get(item.slug)?.pricePence !== null && bySlug.get(item.slug)?.pricePence !== undefined);
      let totalPence: number | null = null;
      let discountPence = 0;
      if (allPricesKnown) {
        const tiers = await tx.dealTier.findMany({ where: { isActive: true }, orderBy: { minQuantity: "desc" }, select: { minQuantity: true, discountType: true, discountPercent: true, discountAmountPence: true, roundingIncrementPence: true } });
        const pricing = calculateCookieDeals(requested.map((item) => {
          const product = bySlug.get(item.slug)!;
          return { slug: product.slug, quantity: item.quantity, unitPricePence: product.pricePence!, excludeFromDeals: product.excludeFromDeals };
        }), tiers);
        totalPence = pricing.totalPence;
        discountPence = pricing.discountPence;
      }

      const created = await tx.order.create({
        data: {
          orderNumber, customerName, customerEmail,
          comments: typeof customer.comments === "string" ? customer.comments.trim() || null : null,
          status: "PENDING_REVIEW", paymentStatus: "UNPAID", paymentMethod,
          totalPence, discountPence, isDemo: false, collectionSlotId: body.collectionSlotId as string,
          items: { create: requested.map((item) => {
            const product = bySlug.get(item.slug)!;
            return { productId: product.id, productSlug: product.slug, productName: product.name, quantity: item.quantity, unitPricePence: product.pricePence };
          }) },
        },
        select: { id: true, orderNumber: true, totalPence: true, discountPence: true },
      });
      await tx.emailOutbox.createMany({
        data: [
          { orderId: created.id, type: "CUSTOMER_CONFIRMATION" as const, recipient: customerEmail },
          ...(process.env.BUSINESS_NOTIFICATION_EMAIL ? [{ orderId: created.id, type: "BUSINESS_NOTIFICATION" as const, recipient: process.env.BUSINESS_NOTIFICATION_EMAIL }] : []),
        ],
        skipDuplicates: true,
      });
      return created;
    });
    await dispatchOrderEmails(order.id);
    return NextResponse.json({
      orderCreated: true, orderNumber: order.orderNumber, itemCount,
      totalPence: order.totalPence, discountPence: order.discountPence,
      paymentStatus: "UNPAID",
      message: `Thank you! Order ${order.orderNumber} has been placed and your collection space is reserved. Payment is due upon collection by ${paymentMethod === "CASH" ? "cash" : "card"}. Secure online payments are coming soon.`,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "COLLECTION_SLOT_UNAVAILABLE") {
      return NextResponse.json({ message: "That collection slot is no longer available. Please choose another time." }, { status: 409 });
    }
    if (error instanceof Error && error.message === "PRODUCT_UNAVAILABLE") {
      return NextResponse.json({ message: "A product is no longer available. Please refresh your basket." }, { status: 400 });
    }
    console.error("Unable to create customer order.", error);
    return NextResponse.json({ message: "We couldn't place your order. Please try again later." }, { status: 503 });
  }
}

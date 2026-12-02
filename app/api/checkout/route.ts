import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { MAX_CART_ITEMS, MAX_ITEM_QUANTITY } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { ukTodayStart } from "@/lib/collection";
import { getStripe } from "@/lib/stripe";
import { calculateOrderTotal } from "@/lib/payment";

type RequestBody = {
  items?: unknown;
  collectionSlotId?: unknown;
  customer?: { name?: unknown; email?: unknown; comments?: unknown };
};
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export async function POST(request: Request) {
  let body: RequestBody;
  try {
    const parsed: unknown = await request.json();
    if (!isRecord(parsed)) return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
    body = parsed as RequestBody;
  } catch {
    return NextResponse.json({ message: "Request must contain valid JSON." }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) return NextResponse.json({ message: "Checkout is not available until the store database is configured." }, { status: 503 });
  if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ message: "Online payments are not configured yet. Please try again later." }, { status: 503 });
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
  if (typeof body.collectionSlotId !== "string" || body.collectionSlotId.length < 1 || body.collectionSlotId.length > 100) {
    return NextResponse.json({ message: "Please choose an available collection date and time." }, { status: 400 });
  }

  let orderId: string | null = null;
  let stripeSessionId: string | null = null;
  try {
    const orderNumber = "SCC-" + randomUUID().slice(0, 8).toUpperCase();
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
      if (reserved.count !== 1) throw new Error("COLLECTION_SLOT_UNAVAILABLE");

      const products = await tx.product.findMany({
        where: { slug: { in: requested.map((item) => item.slug) }, isPublished: true, isArchived: false },
      });
      if (products.length !== requested.length) throw new Error("PRODUCT_UNAVAILABLE");
      const bySlug = new Map(products.map((product) => [product.slug, product]));
      const totalPence = calculateOrderTotal(requested.map((item) => ({
        quantity: item.quantity,
        unitPricePence: bySlug.get(item.slug)?.pricePence ?? null,
      })));

      const created = await tx.order.create({
        data: {
          orderNumber,
          customerName: customer.name.trim(),
          customerEmail: customer.email.trim().toLowerCase(),
          comments: typeof customer.comments === "string" ? customer.comments.trim() || null : null,
          status: "PENDING_REVIEW",
          paymentStatus: "PENDING",
          isDemo: false,
          totalPence,
          collectionSlotId: body.collectionSlotId as string,
          items: { create: requested.map((item) => {
            const product = bySlug.get(item.slug)!;
            return { productId: product.id, productSlug: product.slug, productName: product.name, quantity: item.quantity, unitPricePence: product.pricePence };
          }) },
        },
        select: { id: true, orderNumber: true },
      });
      orderId = created.id;
      return { ...created, totalPence, products: requested.map((item) => ({ ...item, product: bySlug.get(item.slug)! })) };
    });

    const stripe = getStripe();
    const publicSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (process.env.NODE_ENV === "production" && !publicSiteUrl) {
      throw new Error("INVALID_PUBLIC_SITE_URL");
    }
    const origin = publicSiteUrl ? new URL(publicSiteUrl).origin : new URL(request.url).origin;
    if (process.env.NODE_ENV === "production" && !origin.startsWith("https://")) {
      throw new Error("INVALID_PUBLIC_SITE_URL");
    }
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: customer.email.trim().toLowerCase(),
      client_reference_id: order.id,
      metadata: { orderId: order.id, orderNumber: order.orderNumber },
      payment_intent_data: { metadata: { orderId: order.id, orderNumber: order.orderNumber } },
      line_items: order.products.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "gbp",
          unit_amount: item.product.pricePence!,
          product_data: { name: item.product.name, description: item.product.shortDescription },
        },
      })),
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel?order_id=${encodeURIComponent(order.id)}`,
    });
    stripeSessionId = session.id;
    if (!session.url) throw new Error("STRIPE_SESSION_URL_MISSING");
    await prisma.order.update({ where: { id: order.id }, data: { stripeSessionId: session.id } });
    return NextResponse.json({ checkoutUrl: session.url });
  } catch (error) {
    let safeToReleaseReservation = stripeSessionId === null;
    if (stripeSessionId) {
      try {
        const expiredSession = await getStripe().checkout.sessions.expire(stripeSessionId);
        safeToReleaseReservation = expiredSession.status === "expired";
      } catch (expireError) {
        console.error("Unable to expire orphaned Stripe Checkout session; keeping its collection reservation.", expireError);
      }
    }
    if (orderId && safeToReleaseReservation) {
      try {
        await prisma.$transaction(async (tx) => {
          const order = await tx.order.findUnique({ where: { id: orderId! }, select: { collectionSlotId: true, paymentStatus: true } });
          if (order?.paymentStatus === "PENDING") {
            await tx.order.update({ where: { id: orderId! }, data: { paymentStatus: "FAILED", status: "CANCELLED" } });
            if (order.collectionSlotId) await tx.collectionSlot.updateMany({ where: { id: order.collectionSlotId, bookedCount: { gt: 0 } }, data: { bookedCount: { decrement: 1 } } });
          }
        });
      } catch (cleanupError) {
        console.error("Unable to release collection reservation after checkout failure.", cleanupError);
      }
    }
    if (error instanceof Error && error.message === "COLLECTION_SLOT_UNAVAILABLE") return NextResponse.json({ message: "That collection slot is no longer available. Please choose another time." }, { status: 409 });
    if (error instanceof Error && error.message === "PRODUCT_UNAVAILABLE") return NextResponse.json({ message: "A product is no longer available. Please refresh your basket." }, { status: 400 });
    if (error instanceof Error && error.message === "PRODUCT_PRICE_UNAVAILABLE") return NextResponse.json({ message: "One or more products do not have a confirmed price and cannot be purchased yet." }, { status: 400 });
    if (error instanceof Error && error.message === "ORDER_TOTAL_INVALID") return NextResponse.json({ message: "The order total could not be calculated." }, { status: 400 });
    if (error instanceof Error && error.message === "INVALID_PUBLIC_SITE_URL") return NextResponse.json({ message: "Checkout is not configured correctly. Please contact the store." }, { status: 503 });
    console.error("Unable to create Stripe Checkout session.", error);
    return NextResponse.json({ message: "We couldn't start secure checkout. Please try again later." }, { status: 503 });
  }
}

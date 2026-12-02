import { NextResponse } from "next/server";
import { MAX_CART_ITEMS, MAX_ITEM_QUANTITY } from "@/lib/cart";
import { getProductBySlug } from "@/lib/products";

type OrderRequest = {
  items?: unknown;
  customer?: {
    name?: unknown;
    email?: unknown;
    comments?: unknown;
  };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  let body: OrderRequest;
  try {
    const parsed: unknown = await request.json();
    if (!isRecord(parsed)) return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
    body = parsed as OrderRequest;
  } catch {
    return NextResponse.json({ message: "Request must contain valid JSON." }, { status: 400 });
  }

  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > MAX_CART_ITEMS) {
    return NextResponse.json({ message: "Your basket must contain between 1 and 30 different products." }, { status: 400 });
  }

  const seen = new Set<string>();
  const validatedItems: { slug: string; name: string; quantity: number }[] = [];
  for (const rawItem of body.items) {
    if (!isRecord(rawItem) || typeof rawItem.slug !== "string" || !Number.isInteger(rawItem.quantity)) {
      return NextResponse.json({ message: "One or more basket items are invalid." }, { status: 400 });
    }
    const { slug, quantity } = rawItem as { slug: string; quantity: number };
    if (seen.has(slug) || quantity < 1 || quantity > MAX_ITEM_QUANTITY) {
      return NextResponse.json({ message: "Please check your basket quantities and try again." }, { status: 400 });
    }
    const product = getProductBySlug(slug);
    if (!product) return NextResponse.json({ message: "A product in your basket could not be found. Please refresh your basket." }, { status: 400 });
    seen.add(slug);
    validatedItems.push({ slug, name: product.name, quantity });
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

  // Prices and persistence are intentionally unavailable until owner details and Stage 4 database setup are complete.
  return NextResponse.json({
    mode: "demo",
    orderCreated: false,
    itemCount: validatedItems.reduce((sum, item) => sum + item.quantity, 0),
    items: validatedItems,
    totalPence: null,
    message: "Your basket passed the server-side demo checks. No order has been placed or saved. Confirmed prices and the order database are needed before real orders can be accepted.",
  });
}

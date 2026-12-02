import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { processOrderEmailOutbox } from "@/lib/email";
import { isSuccessfulCheckoutEvent, shouldReleaseExpiredCheckout } from "@/lib/payment";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !webhookSecret) {
    return NextResponse.json({ message: "Webhook is not configured." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    const rawBody = await request.text();
    event = getStripe().webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed.", error);
    return NextResponse.json({ message: "Invalid webhook signature." }, { status: 400 });
  }

  let orderId: string | null = null;
  try {
    await prisma.$transaction(async (tx) => {
      const alreadyProcessed = await tx.stripeWebhookEvent.findUnique({ where: { eventId: event.id } });
      if (alreadyProcessed) {
        const metadata = (event.data.object as unknown as { metadata?: Record<string, string> }).metadata;
        orderId = metadata?.orderId ?? null;
        return;
      }

      if (event.type === "payment_intent.payment_failed") {
        const intent = event.data.object as Stripe.PaymentIntent;
        orderId = intent.metadata?.orderId ?? null;
        if (orderId) {
          await tx.order.updateMany({ where: { id: orderId, paymentStatus: "PENDING" }, data: { paymentStatus: "FAILED" } });
        }
      } else if (event.type.startsWith("checkout.session.")) {
        const object = event.data.object as Stripe.Checkout.Session;
        orderId = object.metadata?.orderId ?? null;
        const order = orderId ? await tx.order.findUnique({ where: { id: orderId }, select: { id: true, paymentStatus: true, collectionSlotId: true, customerEmail: true } }) : null;
        if (order) {
          if (isSuccessfulCheckoutEvent(event.type, object.payment_status)) {
            const markedPaid = await tx.order.updateMany({
              where: { id: order.id, paymentStatus: { in: ["PENDING", "FAILED"] } },
              data: {
                paymentStatus: "PAID",
                paidAt: new Date(),
                stripePaymentIntentId: typeof object.payment_intent === "string" ? object.payment_intent : null,
              },
            });
            if (markedPaid.count === 1) {
              await tx.emailOutbox.createMany({
                data: [
                  { orderId: order.id, type: "CUSTOMER_CONFIRMATION", recipient: object.customer_details?.email ?? order.customerEmail },
                  { orderId: order.id, type: "BUSINESS_NOTIFICATION", recipient: process.env.BUSINESS_NOTIFICATION_EMAIL ?? "" },
                ].filter((entry) => entry.recipient.length > 0),
                skipDuplicates: true,
              });
            }
          } else if (shouldReleaseExpiredCheckout(event.type, order.paymentStatus)) {
            await tx.order.update({ where: { id: order.id }, data: { paymentStatus: "EXPIRED", status: "CANCELLED" } });
            if (order.collectionSlotId) {
              await tx.collectionSlot.updateMany({
                where: { id: order.collectionSlotId, bookedCount: { gt: 0 } },
                data: { bookedCount: { decrement: 1 } },
              });
            }
          }
        }
      }

      await tx.stripeWebhookEvent.create({ data: { eventId: event.id, eventType: event.type } });
    });
  } catch (error) {
    console.error("Unable to process Stripe webhook event.", error);
    return NextResponse.json({ message: "Webhook processing failed; Stripe may retry this event." }, { status: 500 });
  }

  if (orderId) {
    try {
      await processOrderEmailOutbox(orderId);
    } catch (error) {
      console.error("Unable to process transactional email outbox.", error);
    }
  }
  return NextResponse.json({ received: true });
}

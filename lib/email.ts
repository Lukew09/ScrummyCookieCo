import { prisma } from "@/lib/prisma";

function escapeHtml(value: string) {
  const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return value.replace(/[&<>"']/g, (character) => entities[character] ?? character);
}

export async function dispatchOrderEmails(orderId: string) {
  const apiKey = process.env.EMAIL_PROVIDER_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    console.warn("Order emails are queued but not sent: configure EMAIL_PROVIDER_API_KEY and EMAIL_FROM.");
    return;
  }
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, collectionSlot: true, emailOutbox: { where: { status: { in: ["PENDING", "FAILED"] } } } },
  });
  if (!order) return;
  const collection = order.collectionSlot
    ? `${order.collectionSlot.date.toLocaleDateString("en-GB", { timeZone: "Europe/London" })}, ${order.collectionSlot.startTime}–${order.collectionSlot.endTime}`
    : "To be confirmed";
  const itemLines = order.items.map((item) => `${item.quantity} × ${item.productName}`).join("\n");
  const subtotalPence = order.items.every((item) => item.unitPricePence !== null)
    ? order.items.reduce((sum, item) => sum + item.quantity * item.unitPricePence!, 0) : null;
  const money = (pence: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pence / 100);
  const subtotal = subtotalPence === null ? "To be confirmed" : money(subtotalPence);
  const savings = order.discountPence > 0 ? money(order.discountPence) : null;
  const paymentMethod = order.paymentMethod === "CASH" ? "Cash on collection" : "Card on collection";
  const total = order.totalPence === null ? "To be confirmed" : money(order.totalPence);

  for (const message of order.emailOutbox) {
    try {
      const isCustomer = message.type === "CUSTOMER_CONFIRMATION";
      const heading = isCustomer ? "We've received your Scrummy order!" : `New order ${order.orderNumber}`;
      const intro = isCustomer
        ? "Thank you for ordering with Scrummy Cookie Co. Your order has been received and is awaiting confirmation."
        : "A new customer order has been placed and is awaiting your review.";
      const priceLines = `Subtotal: ${subtotal}${savings ? `\nMulti-buy savings: -${savings}` : ""}\nTotal: ${total}`;
      const body = `${heading}\n\n${intro}\n\nOrder: ${order.orderNumber}\nCustomer: ${order.customerName}\nEmail: ${order.customerEmail}\n\nItems:\n${itemLines}\n\n${priceLines}\nCollection: ${collection}\nPayment: ${paymentMethod}\n\nPayment is due when the customer collects their order. Secure online payments are coming soon. Customers can currently pay by card or cash on collection.\n\nFreshly Baked, Always Scrummy.\nScrummy Cookie Co.`;
      const html = `<div style="font-family:Arial,sans-serif;color:#20245c;max-width:600px;margin:auto;padding:28px;background:#fff9f2"><h1 style="color:#20245c">${escapeHtml(heading)}</h1><p>${escapeHtml(intro)}</p><div style="background:#f8e9e7;border-radius:16px;padding:20px"><p><strong>Order:</strong> ${escapeHtml(order.orderNumber)}</p><p><strong>Customer:</strong> ${escapeHtml(order.customerName)} (${escapeHtml(order.customerEmail)})</p><p><strong>Items</strong></p><p>${itemLines.split("\n").map(escapeHtml).join("<br>")}</p><p><strong>Subtotal:</strong> ${escapeHtml(subtotal)}</p>${savings ? `<p><strong>Multi-buy savings:</strong> -${escapeHtml(savings)}</p>` : ""}<p><strong>Total:</strong> ${escapeHtml(total)}</p><p><strong>Collection:</strong> ${escapeHtml(collection)}</p><p><strong>Payment:</strong> ${escapeHtml(paymentMethod)}</p></div><p>Payment is due when the customer collects their order. Secure online payments are coming soon. Customers can currently pay by card or cash on collection.</p><p style="font-family:Georgia,serif;font-style:italic;color:#d98f96">Freshly Baked, Always Scrummy.</p></div>`;
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [message.recipient], subject: heading, text: body, html }),
      });
      if (!response.ok) {
        const responseBody = await response.text();
        throw new Error(`Email provider returned ${response.status}: ${responseBody.slice(0, 1000)}`);
      }
      await prisma.emailOutbox.update({ where: { id: message.id }, data: { status: "SENT", sentAt: new Date(), attempts: { increment: 1 }, lastError: null } });
    } catch (error) {
      console.error("Unable to send order email.", error);
      await prisma.emailOutbox.update({ where: { id: message.id }, data: { status: "FAILED", attempts: { increment: 1 }, lastError: error instanceof Error ? error.message.slice(0, 1000) : "Unknown email error" } });
    }
  }
}

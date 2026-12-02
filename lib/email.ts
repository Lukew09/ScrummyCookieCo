import { prisma } from "@/lib/prisma";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] ?? character);
}

export async function processOrderEmailOutbox(orderId: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const businessEmail = process.env.BUSINESS_NOTIFICATION_EMAIL;
  if (!apiKey || !from || !businessEmail) return;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, collectionSlot: true, emailOutbox: true },
  });
  if (!order || order.paymentStatus !== "PAID") return;

  for (const message of order.emailOutbox.filter((item) => item.status !== "SENT")) {
    const itemLines = order.items.map((item) =>
      `<li>${item.quantity} × ${escapeHtml(item.productName)}</li>`
    ).join("");
    const collection = order.collectionSlot
      ? `<p><strong>Collection:</strong> ${order.collectionSlot.date.toLocaleDateString("en-GB", { timeZone: "Europe/London" })}, ${escapeHtml(order.collectionSlot.startTime)}–${escapeHtml(order.collectionSlot.endTime)}</p>`
      : "";
    const customerBody = `<h1>Payment received — Scrummy Cookie Co.</h1><p>Hi ${escapeHtml(order.customerName)},</p><p>Thank you. We have received your payment for order <strong>${escapeHtml(order.orderNumber)}</strong>.</p><ul>${itemLines}</ul><p><strong>Total paid:</strong> £${((order.totalPence ?? 0) / 100).toFixed(2)}</p>${collection}<p>We will be in touch if we need anything else about your order.</p>`;
    const businessBody = `<h1>New paid order — ${escapeHtml(order.orderNumber)}</h1><p>Customer: ${escapeHtml(order.customerName)} (${escapeHtml(order.customerEmail)})</p><ul>${itemLines}</ul><p><strong>Total paid:</strong> £${((order.totalPence ?? 0) / 100).toFixed(2)}</p>${collection}<p>Customer notes: ${escapeHtml(order.comments ?? "None")}</p>`;
    const isCustomer = message.type === "CUSTOMER_CONFIRMATION";
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": message.id,
      },
      body: JSON.stringify({
        from,
        to: [message.recipient],
        subject: isCustomer ? `Order confirmation — ${order.orderNumber}` : `New paid order — ${order.orderNumber}`,
        html: isCustomer ? customerBody : businessBody,
      }),
    });

    if (response.ok) {
      await prisma.emailOutbox.update({ where: { id: message.id }, data: { status: "SENT", sentAt: new Date(), attempts: { increment: 1 }, lastError: null } });
    } else {
      const detail = (await response.text()).slice(0, 1000);
      await prisma.emailOutbox.update({ where: { id: message.id }, data: { status: "FAILED", attempts: { increment: 1 }, lastError: detail } });
      console.error("Transactional email failed.", { orderId, type: message.type, status: response.status });
    }
  }
}

import { prisma } from "@/lib/prisma";
import { parseUkLocalDateTime } from "@/lib/collection";

export async function expirePastCollectionOrders(now = new Date()) {
  const today = new Date(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now) + "T00:00:00.000Z");

  const candidates = await prisma.order.findMany({
    where: {
      status: { in: ["PENDING_REVIEW", "CONFIRMED"] },
      paymentStatus: "UNPAID",
      collectionSlot: { is: { date: { lte: today } } },
    },
    select: { id: true, collectionSlotId: true, collectionSlot: { select: { date: true, endTime: true } } },
    take: 500,
  });

  let expiredCount = 0;
  for (const order of candidates) {
    if (!order.collectionSlot) continue;
    const date = order.collectionSlot.date.toISOString().slice(0, 10);
    const expiryAt = parseUkLocalDateTime(`${date}T${order.collectionSlot.endTime}`);
    if (!expiryAt || expiryAt > now) continue;

    await prisma.$transaction(async (tx) => {
      const expired = await tx.order.updateMany({
        where: { id: order.id, status: { in: ["PENDING_REVIEW", "CONFIRMED"] }, paymentStatus: "UNPAID" },
        data: { status: "EXPIRED" },
      });
      if (expired.count !== 1) return;
      if (order.collectionSlotId) {
        await tx.collectionSlot.updateMany({
          where: { id: order.collectionSlotId, bookedCount: { gt: 0 } },
          data: { bookedCount: { decrement: 1 } },
        });
      }
      expiredCount += 1;
    });
  }
  return expiredCount;
}

"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const schema = z.coerce.number().int().min(1).max(1000);

export async function saveLargeOrderThresholdAction(formData: FormData) {
  await requireAdmin();
  const parsed = schema.safeParse(formData.get("threshold"));
  if (!parsed.success) redirect("/admin/order-settings?error=details");

  await prisma.siteContent.upsert({
    where: { key: "large_order_cookie_threshold" },
    create: {
      key: "large_order_cookie_threshold",
      title: "Large order cookie threshold",
      body: String(parsed.data),
      isPublished: true,
    },
    update: { body: String(parsed.data), isPublished: true },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/order-settings");
  revalidatePath("/basket");
  redirect("/admin/order-settings?saved=1");
}

"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const faqSchema = z.object({
  id: z.string().optional(),
  question: z.string().trim().min(5).max(240),
  answer: z.string().trim().min(5).max(5000),
  sortOrder: z.coerce.number().int().min(0).max(10000),
  isPublished: z.string().optional(),
});
const contentSchema = z.object({
  key: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(160),
  body: z.string().trim().min(2).max(12000),
  isPublished: z.string().optional(),
});

export async function saveFaqAction(fd: FormData) {
  await requireAdmin();
  const parsed = faqSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) redirect("/admin/content?error=faq");
  const { id, question, answer, sortOrder, isPublished } = parsed.data;
  try {
    if (id) await prisma.faq.update({ where: { id }, data: { question, answer, sortOrder, isPublished: isPublished === "on" } });
    else await prisma.faq.create({ data: { question, answer, sortOrder, isPublished: isPublished === "on" } });
  } catch (error) {
    console.error("Unable to save FAQ", error);
    redirect("/admin/content?error=save");
  }
  revalidatePath("/faq");
  revalidatePath("/admin/content");
  redirect("/admin/content?saved=faq");
}

export async function deleteFaqAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") || "");
  if (!id) redirect("/admin/content?error=missing");
  await prisma.faq.delete({ where: { id } });
  revalidatePath("/faq");
  revalidatePath("/admin/content");
  redirect("/admin/content?saved=deleted");
}

export async function saveContentAction(fd: FormData) {
  await requireAdmin();
  const parsed = contentSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) redirect("/admin/content?error=content");
  const { key, title, body, isPublished } = parsed.data;
  try {
    await prisma.siteContent.upsert({
      where: { key },
      create: { key, title, body, isPublished: isPublished === "on" },
      update: { title, body, isPublished: isPublished === "on" },
    });
  } catch (error) {
    console.error("Unable to save website content", error);
    redirect("/admin/content?error=save");
  }
  revalidatePath("/faq");
  revalidatePath("/");
  revalidatePath("/admin/content");
  redirect("/admin/content?saved=content");
}

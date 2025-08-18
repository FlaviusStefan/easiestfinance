// src/app/actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { parse } from "csv-parse/sync";
import { auth } from "@clerk/nextjs/server";

export async function upsertTransaction(formData: FormData) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const id = formData.get("id")?.toString();
  const amountStr = formData.get("amount")?.toString() ?? "0";
  const amount = amountStr.trim(); // Prisma Decimal accepts string
  const description = (formData.get("description")?.toString() ?? "").trim();
  const category = (formData.get("category")?.toString() ?? "Other").trim();
  const type = (formData.get("type")?.toString() ?? "EXPENSE").toUpperCase();
  const dateStr =
    formData.get("date")?.toString() ?? new Date().toISOString().slice(0, 10);
  const date = new Date(dateStr);

  if (!description || !amount) return;

  if (id) {
    // Scope update to THIS user's row
    await prisma.transaction.updateMany({
      where: { id: Number(id), userId },
      data: { amount, description, category, type: type as any, date },
    });
  } else {
    await prisma.transaction.create({
      data: { userId, amount, description, category, type: type as any, date },
    });
  }

  revalidatePath("/");
}

export async function deleteTransaction(formData: FormData) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const id = Number(formData.get("id"));
  if (!id) return;

  // Scope delete to THIS user's row
  await prisma.transaction.deleteMany({ where: { id, userId } });
  revalidatePath("/");
}

export async function importCsv(formData: FormData) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const file = formData.get("file");
  if (!file || !(file instanceof File)) return;

  const buf = Buffer.from(await (file as File).arrayBuffer());
  const text = buf.toString("utf-8");

  // Expect headers: amount,description,category,type,date
  const rows: any[] = parse(text, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  const data = rows
    .map((r) => {
      const amount = String(r.amount ?? "").trim();
      const description = String(r.description ?? "").trim();
      const category = String(r.category ?? "Other").trim() || "Other";
      const type =
        String(r.type ?? "EXPENSE").toUpperCase() === "INCOME"
          ? "INCOME"
          : "EXPENSE";
      const date = new Date(
        String(r.date ?? new Date().toISOString().slice(0, 10))
      );
      if (!amount || !description) return null;
      return {
        userId,        // ⬅️ attach owner
        amount,
        description,
        category,
        type,
        date,
      };
    })
    .filter(Boolean) as {
    userId: string;
    amount: string;
    description: string;
    category: string;
    type: "INCOME" | "EXPENSE";
    date: Date;
  }[];

  if (!data.length) return;

  await prisma.transaction.createMany({ data });
  revalidatePath("/");
}

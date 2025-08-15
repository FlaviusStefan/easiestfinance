// src/app/actions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { parse } from "csv-parse/sync";

export async function upsertTransaction(formData: FormData) {
  const id = formData.get("id")?.toString();
  const amountStr = formData.get("amount")?.toString() ?? "0";
  const amount = amountStr.trim(); // Prisma Decimal accepts string
  const description = (formData.get("description")?.toString() ?? "").trim();
  const category = (formData.get("category")?.toString() ?? "Other").trim();
  const type = (formData.get("type")?.toString() ?? "EXPENSE").toUpperCase();
  const dateStr =
    formData.get("date")?.toString() ??
    new Date().toISOString().slice(0, 10);
  const date = new Date(dateStr);

  if (!description || !amount) return;

  if (id) {
    await prisma.transaction.update({
      where: { id: Number(id) },
      data: { amount, description, category, type: type as any, date },
    });
  } else {
    await prisma.transaction.create({
      data: { amount, description, category, type: type as any, date },
    });
  }

  revalidatePath("/");
}

export async function deleteTransaction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  await prisma.transaction.delete({ where: { id } });
  revalidatePath("/");
}

export async function importCsv(formData: FormData) {
  const file = formData.get("file");
  if (!file || !(file instanceof File)) return;

  const buf = Buffer.from(await file.arrayBuffer());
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
        amount,
        description,
        category,
        type,
        date,
      };
    })
    .filter(Boolean) as {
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

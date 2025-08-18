import { prisma } from "@/lib/prisma";
import { upsertTransaction, deleteTransaction, importCsv } from "./actions";
import { CsvExportButton } from "./components/CsvExportButton";
import { CategoryPie, MonthlyBar } from "./components/Charts";
import { auth } from "@clerk/nextjs/server";

const CATEGORIES = [
  "Salary",
  "Freelance",
  "Investments",
  "Groceries",
  "Utilities",
  "Rent",
  "Transport",
  "Dining",
  "Shopping",
  "Health",
  "Entertainment",
  "Other",
];

function cn(...a: (string | false | undefined)[]) {
  return a.filter(Boolean).join(" ");
}
function formatMoney(n: number) {
  return n.toLocaleString(undefined, { style: "currency", currency: "USD" });
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;

  const { userId } = await auth();
  if (!userId) return null;

  const categoryFilter = sp.category ?? "";
  const sort = sp.sort ?? "date"; // date | amount | category | type | description
  const order: "asc" | "desc" = (sp.order as any) === "asc" ? "asc" : "desc";
  const editId = sp.editId ? Number(sp.editId) : undefined;

  const where = {
    userId,
    ...(categoryFilter ? { category: categoryFilter } : {}),
  } as any;
  const orderBy = [{ [sort]: order }] as any;

  const [rows, editTxn] = await Promise.all([
    prisma.transaction.findMany({ where, orderBy, take: 500 }),
    editId ? prisma.transaction.findFirst({ where: { id: editId, userId } }) : null,
  ]);

  type CsvRow = {
    amount: number;
    description: string;
    category: string;
    type: "INCOME" | "EXPENSE";
    date: string; // ISO date string
  };
  const csvRows: CsvRow[] = rows.map((r) => ({
    amount: Number(r.amount), // Decimal -> number
    description: r.description,
    category: r.category,
    type: r.type as "INCOME" | "EXPENSE",
    date: new Date(r.date).toISOString(), // Date -> string
  }));

  const totals = rows.reduce(
    (acc, r) => {
      const amt = Math.abs(Number(r.amount));
      if (r.type === "INCOME") acc.income += amt;
      else acc.expense += amt;
      return acc;
    },
    { income: 0, expense: 0 }
  );
  const balance = totals.income - totals.expense;

  // Monthly aggregates
  const byMonth: Record<string, { income: number; expense: number }> = {};
  for (const r of rows) {
    const d = new Date(r.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    byMonth[key] ||= { income: 0, expense: 0 };
    const amt = Math.abs(Number(r.amount));
    if (r.type === "INCOME") byMonth[key].income += amt;
    else byMonth[key].expense += amt;
  }
  const monthly = Object.entries(byMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([m, v]) => ({
      month: m,
      income: Number(v.income.toFixed(2)),
      expense: Number(v.expense.toFixed(2)),
    }));

  // Category breakdown (expenses only)
  const catMap: Record<string, number> = {};
  for (const r of rows) {
    if (r.type === "EXPENSE") {
      catMap[r.category] = (catMap[r.category] ?? 0) + Math.abs(Number(r.amount));
    }
  }
  const catPie = Object.entries(catMap).map(([name, value]) => ({
    name,
    value: Number(value.toFixed(2)),
  }));

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-2xl font-semibold">Easiest Financial Tracker</h1>

      {/* Dashboard */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg border bg-white">
          <div className="text-slate-500">Income</div>
          <div className="text-2xl font-semibold text-emerald-600">
            {formatMoney(totals.income)}
          </div>
        </div>
        <div className="p-4 rounded-lg border bg-white">
          <div className="text-slate-500">Expenses</div>
          <div className="text-2xl font-semibold text-rose-600">
            {formatMoney(totals.expense)}
          </div>
        </div>
        <div className="p-4 rounded-lg border bg-white">
          <div className="text-slate-500">Balance</div>
          <div
            className={cn(
              "text-2xl font-semibold",
              balance >= 0 ? "text-black" : "text-rose-600"
            )}
          >
            {formatMoney(balance)}
          </div>
        </div>
      </section>

      {/* Add/Edit form */}
      <section className="p-4 rounded-lg border bg-white">
        <h2 className="font-medium mb-3">
          {editTxn ? "Edit transaction" : "Add transaction"}
        </h2>
        <form
          action={upsertTransaction}
          className="grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
        >
          {editTxn && <input type="hidden" name="id" defaultValue={editTxn.id} />}
          <div className="sm:col-span-1">
            <label className="text-sm text-slate-600">Amount</label>
            <input
              name="amount"
              type="number"
              step="0.01"
              required
              className="mt-1 w-full border rounded px-3 py-2 bg-white text-slate-900"
              defaultValue={editTxn ? String(editTxn.amount) : ""}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm text-slate-600">Description</label>
            <input
              name="description"
              required
              className="mt-1 w-full border rounded px-3 py-2 bg-white text-slate-900"
              defaultValue={editTxn?.description ?? ""}
            />
          </div>
          <div className="sm:col-span-1">
            <label className="text-sm text-slate-600">Category</label>
            <select
              name="category"
              className="mt-1 w-full border rounded px-3 py-2 bg-white text-slate-900"
              defaultValue={editTxn?.category ?? "Other"}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-1">
            <label className="text-sm text-slate-600">Type</label>
            <select
              name="type"
              className="mt-1 w-full border rounded px-3 py-2 bg-white text-slate-900"
              defaultValue={editTxn?.type ?? "EXPENSE"}
            >
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expense</option>
            </select>
          </div>
          <div className="sm:col-span-1">
            <label className="text-sm text-slate-600">Date</label>
            <input
              name="date"
              type="date"
              className="mt-1 w-full border rounded px-3 py-2 bg-white text-slate-900"
              defaultValue={
                editTxn
                  ? new Date(editTxn.date).toISOString().slice(0, 10)
                  : new Date().toISOString().slice(0, 10)
              }
            />
          </div>
          <div className="sm:col-span-6 flex gap-2">
            <button className="px-4 py-2 rounded bg-slate-900 text-white hover:bg-slate-800">
              {editTxn ? "Save" : "Add"}
            </button>
            {editTxn && (
              <a href="/" className="px-4 py-2 rounded border">
                Cancel
              </a>
            )}
          </div>
        </form>
      </section>

      {/* Filters + CSV */}
      <section className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <form className="flex items-center gap-2" action="/">
          <label className="text-sm text-slate-600">Filter by category</label>
          <select
            name="category"
            className="border rounded px-3 py-2 bg-white text-slate-900"
            defaultValue={categoryFilter}
          >
            <option value="">All</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button className="px-3 py-2 rounded border">Apply</button>
        </form>

        <div className="flex gap-2">
          <form action={importCsv} className="flex items-center gap-2">
            <input
              type="file"
              name="file"
              accept=".csv"
              className="border rounded px-3 py-2 bg-white text-slate-900"
            />
            <button className="px-3 py-2 rounded border">Import CSV</button>
          </form>

          <CsvExportButton rows={csvRows} />
        </div>
      </section>

      {/* Table */}
      <section className="overflow-x-auto rounded-lg border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              {(["date", "description", "category", "type", "amount"] as const).map((h) => {
                const params = new URLSearchParams({
                  category: categoryFilter,
                  sort: h,
                  order: sort === h ? (order === "asc" ? "desc" : "asc") : "desc",
                }).toString();
                return (
                  <th key={h} className="text-left p-3 font-medium text-slate-600">
                    <a href={`/?${params}`} className="hover:underline">
                      {h.charAt(0).toUpperCase() + h.slice(1)}
                      {sort === h ? (order === "asc" ? " ▲" : " ▼") : ""}
                    </a>
                  </th>
                );
              })}
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-3 whitespace-nowrap">
                  {new Date(r.date).toISOString().slice(0, 10)}
                </td>
                <td className="p-3">{r.description}</td>
                <td className="p-3">{r.category}</td>
                <td className="p-3">{r.type === "INCOME" ? "Income" : "Expense"}</td>
                <td
                  className={cn(
                    "p-3 text-right",
                    r.type === "INCOME" ? "text-emerald-600" : "text-rose-600"
                  )}
                >
                  {formatMoney(Math.abs(Number(r.amount)))}
                </td>
                <td className="p-3 text-right">
                  <a
                    href={`/?${new URLSearchParams({
                      editId: String(r.id),
                      category: categoryFilter,
                      sort,
                      order,
                    }).toString()}`}
                    className="px-2 py-1 rounded border mr-2"
                  >
                    Edit
                  </a>
                  <form action={deleteTransaction} className="inline">
                    <input type="hidden" name="id" value={r.id} />
                    <button className="px-2 py-1 rounded border">Delete</button>
                  </form>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-500">
                  No transactions yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-4 rounded-lg border bg-white">
          <h3 className="font-medium mb-2">Monthly income vs expenses</h3>
          <MonthlyBar data={monthly} />
        </div>
        <div className="p-4 rounded-lg border bg-white">
          <h3 className="font-medium mb-2">Expenses by category</h3>
          <CategoryPie data={catPie} />
        </div>
      </section>
    </main>
  );
}

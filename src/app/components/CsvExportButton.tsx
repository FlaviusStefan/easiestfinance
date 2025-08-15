// src/components/CsvExportButton.tsx
"use client";

export function CsvExportButton({ rows }: { rows: any[] }) {
  function downloadCsv() {
    const headers = ["amount", "description", "category", "type", "date"];
    const lines = [headers.join(",")];
    for (const r of rows) {
      const line = [
        r.amount,
        r.description,
        r.category,
        r.type,
        new Date(r.date).toISOString().slice(0, 10),
      ]
        .map((v) => String(v).replaceAll('"', '""'))
        .map((v) => (/[,"\\n]/.test(v) ? `"${v}"` : v))
        .join(",");
      lines.push(line);
    }
    const csv = lines.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      onClick={downloadCsv}
      className="px-3 py-2 rounded bg-slate-900 text-white hover:bg-slate-800"
    >
      Export CSV
    </button>
  );
}

"use client";

import { useState, useTransition } from "react";
import { saveCompensation } from "@/app/actions/compensation";

function peso(value) {
  return `\u20B1${Number(value || 0).toLocaleString("en-PH")}`;
}

function newRow(columns) {
  const cells = {};
  for (const col of columns) {
    cells[col.id] = col.id === "status" ? "PENDING" : "";
  }
  return { id: `r${Date.now()}${Math.random().toString(36).slice(2, 6)}`, cells };
}

export function CompensationSheet({ eventId, eventTitle, initialColumns, initialRows, totalSales }) {
  const [columns, setColumns] = useState(initialColumns);
  const [rows, setRows] = useState(initialRows);
  const [edit, setEdit] = useState(initialRows.length === 0);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  // Totals.
  const released = rows.reduce(
    (sum, row) => (String(row.cells?.status).toUpperCase() === "RELEASE" ? sum + Number(row.cells?.payment || 0) : sum),
    0,
  );
  const unpaid = rows.reduce(
    (sum, row) => (String(row.cells?.status).toUpperCase() !== "RELEASE" ? sum + Number(row.cells?.payment || 0) : sum),
    0,
  );
  const remaining = Number(totalSales) - released - unpaid;

  function setCell(rowId, colId, value) {
    setRows((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, cells: { ...row.cells, [colId]: value } } : row)),
    );
  }

  function addRow() {
    setRows((prev) => [...prev, newRow(columns)]);
  }

  function deleteRow(rowId) {
    setRows((prev) => prev.filter((row) => row.id !== rowId));
  }

  function addColumn() {
    const label = window.prompt("New column name:");
    if (!label) {
      return;
    }
    const id = `c${Date.now()}`;
    setColumns((prev) => [...prev, { id, label: label.trim(), fixed: false }]);
  }

  function deleteColumn(colId) {
    setColumns((prev) => prev.filter((col) => col.id !== colId));
    setRows((prev) =>
      prev.map((row) => {
        const cells = { ...row.cells };
        delete cells[colId];
        return { ...row, cells };
      }),
    );
  }

  function save() {
    setMessage("");
    startTransition(async () => {
      const result = await saveCompensation(eventId, JSON.stringify({ columns, rows }));
      setMessage(result.ok ? "Saved." : result.error || "Could not save.");
      if (result.ok) {
        setEdit(false);
      }
    });
  }

  async function download() {
    const XLSX = await import("xlsx");
    const header = columns.map((col) => col.label);
    const body = rows.map((row) => columns.map((col) => row.cells?.[col.id] ?? ""));
    const totals = [
      [],
      ["Total sales", totalSales],
      ["Total Breakdown cost", released],
      ["Total of unpaid", unpaid],
      ["Total remaining sales", remaining],
    ];
    const ws = XLSX.utils.aoa_to_sheet([header, ...body, ...totals]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Compensation");
    const name = `${eventTitle}-compensation.xlsx`.replace(/[^\w.-]+/g, "_");
    XLSX.writeFile(wb, name);
  }

  const cellInput = "w-full bg-transparent px-2 py-1.5 text-sm outline-none";

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-background/40">
              {columns.map((col) => (
                <th key={col.id} className="border-r border-line px-2 py-2 font-semibold">
                  <div className="flex items-center justify-between gap-1">
                    <span>{col.label}</span>
                    {edit && !col.fixed ? (
                      <button
                        type="button"
                        onClick={() => deleteColumn(col.id)}
                        title="Delete column"
                        className="text-xs text-red-600 hover:text-red-800"
                      >
                        &times;
                      </button>
                    ) : null}
                  </div>
                </th>
              ))}
              {edit ? <th className="px-2 py-2" /> : null}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="px-3 py-6 text-center text-sm text-muted">
                  No records yet. Click &ldquo;Add row&rdquo; to start.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-b border-line last:border-0">
                  {columns.map((col) => (
                    <td key={col.id} className="border-r border-line align-top">
                      {!edit ? (
                        <span className="block px-2 py-1.5 text-sm">{row.cells?.[col.id] || ""}</span>
                      ) : col.id === "status" ? (
                        <select
                          value={row.cells?.[col.id] || "PENDING"}
                          onChange={(event) => setCell(row.id, col.id, event.target.value)}
                          className={cellInput}
                        >
                          <option value="RELEASE">RELEASE</option>
                          <option value="PENDING">PENDING</option>
                        </select>
                      ) : (
                        <input
                          type={col.id === "payment" ? "number" : "text"}
                          value={row.cells?.[col.id] || ""}
                          onChange={(event) => setCell(row.id, col.id, event.target.value)}
                          className={cellInput}
                        />
                      )}
                    </td>
                  ))}
                  {edit ? (
                    <td className="px-2 text-center">
                      <button
                        type="button"
                        onClick={() => deleteRow(row.id)}
                        title="Delete row"
                        className="text-red-600 hover:text-red-800"
                      >
                        &times;
                      </button>
                    </td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {edit ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={addRow}
            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:border-brand"
          >
            + Add row
          </button>
          <button
            type="button"
            onClick={addColumn}
            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:border-brand"
          >
            + Add column
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {edit ? (
          <button
            type="button"
            onClick={save}
            disabled={pending}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {pending ? "Saving…" : "Save"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setEdit(true)}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
          >
            Edit
          </button>
        )}
        <button
          type="button"
          onClick={download}
          className="rounded-lg border border-line px-4 py-2 text-sm font-medium hover:border-brand"
        >
          Download (Excel)
        </button>
        {message ? <span className="text-sm text-muted">{message}</span> : null}
      </div>

      <dl className="space-y-1 text-sm">
        <div className="flex gap-2">
          <dt className="font-medium">Total sales:</dt>
          <dd>{peso(totalSales)}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="font-medium">Total Breakdown cost:</dt>
          <dd>{peso(released)}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="font-medium">Total of unpaid:</dt>
          <dd>{peso(unpaid)}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="font-medium">Total remaining sales:</dt>
          <dd className={remaining < 0 ? "font-semibold text-red-600" : "font-semibold text-emerald-600"}>
            {peso(remaining)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
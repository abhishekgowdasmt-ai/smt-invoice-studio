import { useMemo, useState } from "react";
import { monthLabel } from "../lib/dates";
import { computeTotals } from "../lib/invoiceMath";
import { formatINR } from "../lib/money";
import { useStore } from "../store";

export function ReportsPage() {
  const store = useStore();
  const months = [...new Set(store.invoices.map((i) => i.invoiceMonth).filter(Boolean))] as string[];
  const [month, setMonth] = useState("all");

  const rows = useMemo(() => {
    return store.invoices
      .filter((inv) => inv.status !== "cancelled" && inv.status !== "draft")
      .filter((inv) => (month === "all" ? true : inv.invoiceMonth === month))
      .map((inv) => {
        const party = store.partyById(inv.billingPartyId);
        return { inv, party, totals: computeTotals(inv, party) };
      });
  }, [store, month]);

  const summary = rows.reduce(
    (acc, row) => {
      acc.taxable += row.totals.taxable;
      acc.cgst += row.totals.cgst;
      acc.sgst += row.totals.sgst;
      acc.igst += row.totals.igst;
      acc.grand += row.totals.grandTotal;
      if (row.inv.taxMode === "reverse") acc.rcm += row.totals.taxable;
      return acc;
    },
    { taxable: 0, cgst: 0, sgst: 0, igst: 0, grand: 0, rcm: 0 },
  );

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Accounts</p>
          <h1>GST summary</h1>
        </div>
        <select value={month} onChange={(e) => setMonth(e.target.value)}>
          <option value="all">All service months</option>
          {months.sort().reverse().map((m) => (
            <option key={m} value={m}>
              {monthLabel(m)}
            </option>
          ))}
        </select>
      </div>
      <section className="stat-grid">
        <article>
          <span>Taxable value</span>
          <strong>₹ {formatINR(summary.taxable, 0)}</strong>
        </article>
        <article>
          <span>CGST + SGST</span>
          <strong>₹ {formatINR(summary.cgst + summary.sgst)}</strong>
        </article>
        <article>
          <span>RCM turnover</span>
          <strong>₹ {formatINR(summary.rcm, 0)}</strong>
        </article>
        <article>
          <span>Invoice total</span>
          <strong>₹ {formatINR(summary.grand, 0)}</strong>
        </article>
      </section>
      <div className="card">
        <table className="data">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Party</th>
              <th>Taxable</th>
              <th>CGST</th>
              <th>SGST</th>
              <th>IGST</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ inv, party, totals }) => (
              <tr key={inv.id}>
                <td>{inv.number}</td>
                <td>{party?.shortName}</td>
                <td>₹ {formatINR(totals.taxable)}</td>
                <td>₹ {formatINR(totals.cgst)}</td>
                <td>₹ {formatINR(totals.sgst)}</td>
                <td>₹ {formatINR(totals.igst)}</td>
                <td>₹ {formatINR(totals.grandTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

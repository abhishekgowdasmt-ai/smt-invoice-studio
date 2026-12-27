import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { formatDateIN, monthLabel } from "../lib/dates";
import { computeTotals } from "../lib/invoiceMath";
import { formatINR } from "../lib/money";
import { useStore } from "../store";

export function InvoicesPage() {
  const store = useStore();
  const [q, setQ] = useState("");
  const [partyId, setPartyId] = useState("all");
  const [status, setStatus] = useState("all");
  const [month, setMonth] = useState("all");

  const months = [...new Set(store.invoices.map((i) => i.invoiceMonth).filter(Boolean))] as string[];

  const rows = useMemo(() => {
    return store.invoices
      .filter((inv) => (partyId === "all" ? true : inv.billingPartyId === partyId))
      .filter((inv) => (status === "all" ? true : inv.status === status))
      .filter((inv) => (month === "all" ? true : inv.invoiceMonth === month))
      .filter((inv) => {
        const hay = `${inv.number} ${inv.endClientName} ${inv.subject}`.toLowerCase();
        return hay.includes(q.toLowerCase());
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number));
  }, [store.invoices, q, partyId, status, month]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Register</p>
          <h1>Invoices</h1>
        </div>
        <Link className="btn" to="/invoices/new">
          New invoice
        </Link>
      </div>
      <div className="filters">
        <input placeholder="Search number, client, subject" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={partyId} onChange={(e) => setPartyId(e.target.value)}>
          <option value="all">All billing parties</option>
          {store.parties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.shortName}
            </option>
          ))}
        </select>
        <select value={month} onChange={(e) => setMonth(e.target.value)}>
          <option value="all">All service months</option>
          {months.sort().reverse().map((m) => (
            <option key={m} value={m}>
              {monthLabel(m)}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="issued">Issued</option>
          <option value="paid">Paid</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      <div className="card">
        <table className="data">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Date</th>
              <th>Bill to</th>
              <th>Service</th>
              <th>Tax</th>
              <th>Grand total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((inv) => {
              const party = store.partyById(inv.billingPartyId);
              const totals = computeTotals(inv, party);
              return (
                <tr key={inv.id}>
                  <td>
                    <Link to={`/invoices/${inv.id}`}>{inv.number}</Link>
                  </td>
                  <td>{formatDateIN(inv.date)}</td>
                  <td>
                    {party?.shortName}
                    <div className="muted">{inv.endClientName}</div>
                  </td>
                  <td>{inv.invoiceMonth ? monthLabel(inv.invoiceMonth) : "—"}</td>
                  <td>{inv.taxMode === "reverse" ? "RCM" : "CGST+SGST"}</td>
                  <td>₹ {formatINR(totals.grandTotal)}</td>
                  <td>
                    <span className={`pill ${inv.status}`}>{inv.status}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { Link } from "react-router-dom";
import { currentMonth, monthLabel } from "../lib/dates";
import { computeTotals } from "../lib/invoiceMath";
import { formatINR, formatINRShort } from "../lib/money";
import { useStore } from "../store";

export function DashboardPage() {
  const store = useStore();
  const month = currentMonth();
  const live = store.invoices.filter((i) => i.status !== "cancelled");
  const billed = live.reduce((sum, inv) => {
    const party = store.partyById(inv.billingPartyId);
    return sum + computeTotals(inv, party).grandTotal;
  }, 0);
  const gst = live.reduce((sum, inv) => {
    const party = store.partyById(inv.billingPartyId);
    return sum + computeTotals(inv, party).taxTotal;
  }, 0);
  const outstanding = live
    .filter((i) => i.status !== "paid")
    .reduce((sum, inv) => sum + computeTotals(inv, store.partyById(inv.billingPartyId)).grandTotal, 0);
  const thisMonth = live.filter((i) => i.invoiceMonth === month || i.date.startsWith(month));

  const byParty = store.parties.map((party) => {
    const invoices = live.filter((i) => i.billingPartyId === party.id);
    const total = invoices.reduce((sum, inv) => sum + computeTotals(inv, party).grandTotal, 0);
    return { party, count: invoices.length, total };
  });

  const recent = [...store.invoices].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Shree Maruthi Travels</p>
          <h1>Invoice control room</h1>
          <p className="lede">Raise GST tax invoices for every billing partner, with the same layouts used on your printed bills.</p>
        </div>
        <div className="head-actions">
          <Link className="btn ghost" to="/monthly">
            Monthly run
          </Link>
          <Link className="btn" to="/invoices/new">
            New invoice
          </Link>
        </div>
      </div>

      <section className="stat-grid">
        <article>
          <span>Total billed</span>
          <strong>{formatINRShort(billed)}</strong>
          <small>{live.length} live invoices</small>
        </article>
        <article>
          <span>GST charged</span>
          <strong>{formatINRShort(gst)}</strong>
          <small>Forward charge only</small>
        </article>
        <article>
          <span>Outstanding</span>
          <strong>{formatINRShort(outstanding)}</strong>
          <small>Issued, not marked paid</small>
        </article>
        <article>
          <span>{monthLabel(month)}</span>
          <strong>{thisMonth.length}</strong>
          <small>Invoices dated or billed this month</small>
        </article>
      </section>

      <section className="split">
        <div className="card">
          <div className="card-head">
            <h2>Billing partners</h2>
            <Link to="/clients">Manage</Link>
          </div>
          <div className="party-list">
            {byParty.map(({ party, count, total }) => (
              <div key={party.id} className="party-row">
                <div>
                  <strong>{party.shortName}</strong>
                  <span>
                    {party.seriesPrefix}
                    {String(party.nextNumber).padStart(party.pad, "0")} next · {party.taxMode === "reverse" ? "RCM" : "5% GST"}
                  </span>
                </div>
                <div>
                  <b>₹ {formatINR(total, 0)}</b>
                  <span>{count} invoices</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <h2>Recent invoices</h2>
            <Link to="/invoices">View all</Link>
          </div>
          <table className="data">
            <thead>
              <tr>
                <th>Number</th>
                <th>Client</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((inv) => {
                const party = store.partyById(inv.billingPartyId);
                const total = computeTotals(inv, party).grandTotal;
                return (
                  <tr key={inv.id}>
                    <td>
                      <Link to={`/invoices/${inv.id}`}>{inv.number}</Link>
                    </td>
                    <td>{inv.endClientName || party?.shortName}</td>
                    <td>₹ {formatINR(total, 0)}</td>
                    <td>
                      <span className={`pill ${inv.status}`}>{inv.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

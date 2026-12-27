import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { addMonths, currentMonth, endOfMonth, monthLabel, startOfMonth } from "../lib/dates";
import { nextInvoiceNumber } from "../lib/invoiceMath";
import { uid } from "../lib/money";
import { useStore } from "../store";
import type { Invoice } from "../types";

export function MonthlyRunPage() {
  const store = useStore();
  const navigate = useNavigate();
  const [month, setMonth] = useState(addMonths(currentMonth(), -1));

  const rows = useMemo(() => {
    return store.endClients.map((client) => {
      const party = store.partyById(client.billingPartyId)!;
      const previous = store.invoices
        .filter((inv) => inv.endClientId === client.id && inv.status !== "cancelled")
        .sort((a, b) => b.date.localeCompare(a.date))[0];
      const existing = store.invoices.find(
        (inv) => inv.endClientId === client.id && inv.invoiceMonth === month && inv.status !== "cancelled",
      );
      return { client, party, previous, existing };
    });
  }, [store, month]);

  function createFrom(clientId: string) {
    const client = store.endClientById(clientId);
    if (!client) return;
    const party = store.partyById(client.billingPartyId)!;
    const previous = store.invoices
      .filter((inv) => inv.endClientId === client.id)
      .sort((a, b) => b.date.localeCompare(a.date))[0];
    const description = client.defaultDescription.replace("{month}", monthLabel(month));
    const invoice: Invoice = {
      id: uid("inv"),
      number: nextInvoiceNumber(party),
      date: new Date().toISOString().slice(0, 10),
      billingPartyId: party.id,
      locationId: client.locationId ?? previous?.locationId ?? party.locations[0].id,
      endClientId: client.id,
      endClientName: client.name,
      invoiceMonth: month,
      servicePeriodFrom: party.template === "ttm" ? startOfMonth(month) : undefined,
      servicePeriodTo: party.template === "ttm" ? endOfMonth(month) : undefined,
      subject: description,
      items: previous
        ? previous.items.map((item) => ({ ...item, id: uid("line"), description }))
        : [{ id: uid("line"), description, amount: 0 }],
      extras: previous?.extras ?? { driverAllowDay: 0, driverAllowNight: 0, tollParking: 0, interstatePermit: 0 },
      taxMode: party.taxMode,
      status: "draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.saveInvoice(invoice, true);
    navigate(`/invoices/${invoice.id}/edit`);
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Repeat billing</p>
          <h1>Monthly run</h1>
          <p className="lede">Clone last month’s amounts and extras, then assign the next number in each series.</p>
        </div>
        <label className="month-pick">
          Service month
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </label>
      </div>
      <div className="card">
        <table className="data">
          <thead>
            <tr>
              <th>Billing party</th>
              <th>Account</th>
              <th>Last invoice</th>
              <th>{monthLabel(month)}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ client, party, previous, existing }) => (
              <tr key={client.id}>
                <td>{party.shortName}</td>
                <td>
                  {client.name}
                  {client.streamLabel ? ` · ${client.streamLabel}` : ""}
                </td>
                <td>
                  {previous ? (
                    <Link to={`/invoices/${previous.id}`}>
                      {previous.number} · {previous.invoiceMonth ? monthLabel(previous.invoiceMonth) : previous.date}
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
                <td>
                  {existing ? (
                    <Link to={`/invoices/${existing.id}`}>{existing.number}</Link>
                  ) : (
                    <span className="muted">Not raised</span>
                  )}
                </td>
                <td>
                  {existing ? (
                    <Link to={`/invoices/${existing.id}/edit`}>Open</Link>
                  ) : (
                    <button className="btn small" onClick={() => createFrom(client.id)}>
                      Create draft
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

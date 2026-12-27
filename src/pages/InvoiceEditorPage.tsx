import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { InvoiceDocument } from "../components/InvoiceDocument";
import { SheetPreview } from "../components/SheetPreview";
import { endOfMonth, monthLabel, startOfMonth } from "../lib/dates";
import { computeTotals, nextInvoiceNumber } from "../lib/invoiceMath";
import { formatINR, uid } from "../lib/money";
import { useStore } from "../store";
import type { Invoice } from "../types";

export function InvoiceEditorPage() {
  const store = useStore();
  const navigate = useNavigate();
  const { id } = useParams();
  const [params] = useSearchParams();
  const existing = id ? store.invoiceById(id) : undefined;

  const [invoice, setInvoice] = useState<Invoice>(() => {
    if (existing) return existing;
    const partyId = params.get("party") || store.parties[0].id;
    const clientId = params.get("client") || undefined;
    return store.createDraft(partyId, clientId);
  });

  useEffect(() => {
    if (existing) setInvoice(existing);
  }, [existing]);
  const party = store.partyById(invoice.billingPartyId) ?? store.parties[0];
  const clients = store.endClients.filter((c) => c.billingPartyId === party.id);
  const totals = computeTotals(invoice, party);

  function patch(partial: Partial<Invoice>) {
    setInvoice((prev) => ({ ...prev, ...partial, updatedAt: new Date().toISOString() }));
  }

  function changeParty(billingPartyId: string) {
    const nextParty = store.partyById(billingPartyId);
    if (!nextParty) return;
    const firstClient = store.endClients.find((c) => c.billingPartyId === billingPartyId);
    patch({
      billingPartyId,
      locationId: firstClient?.locationId ?? nextParty.locations[0].id,
      endClientId: firstClient?.id,
      endClientName: firstClient?.name,
      taxMode: nextParty.taxMode,
      number: existing ? invoice.number : nextInvoiceNumber(nextParty),
      items: [
        {
          id: uid("line"),
          description: firstClient?.defaultDescription ?? "Cab Hire Charges",
          amount: invoice.items[0]?.amount ?? 0,
        },
      ],
    });
  }

  function changeClient(endClientId: string) {
    const client = store.endClientById(endClientId);
    if (!client) return;
    const month = invoice.invoiceMonth ? monthLabel(invoice.invoiceMonth) : "";
    const description = client.defaultDescription.replace("{month}", month);
    patch({
      endClientId,
      endClientName: client.name,
      locationId: client.locationId ?? invoice.locationId,
      subject: description,
      items: invoice.items.map((item, idx) => (idx === 0 ? { ...item, description } : item)),
    });
  }

  function changeMonth(invoiceMonth: string) {
    const month = monthLabel(invoiceMonth);
    const client = invoice.endClientId ? store.endClientById(invoice.endClientId) : undefined;
    const description = (client?.defaultDescription ?? invoice.items[0]?.description ?? "").replace("{month}", month);
    patch({
      invoiceMonth,
      servicePeriodFrom: party.template === "ttm" ? startOfMonth(invoiceMonth) : invoice.servicePeriodFrom,
      servicePeriodTo: party.template === "ttm" ? endOfMonth(invoiceMonth) : invoice.servicePeriodTo,
      subject: description,
      items: invoice.items.map((item, idx) => (idx === 0 ? { ...item, description } : item)),
    });
  }

  function save(status: Invoice["status"]) {
    const payload = { ...invoice, status };
    store.saveInvoice(payload, !existing);
    navigate(`/invoices/${payload.id}`);
  }

  return (
    <div className="page editor-page">
      <div className="page-head no-print">
        <div>
          <p className="eyebrow">{existing ? "Edit invoice" : "New invoice"}</p>
          <h1>{invoice.number}</h1>
        </div>
        <div className="head-actions">
          <Link className="btn ghost" to="/invoices">
            Cancel
          </Link>
          <button className="btn ghost" onClick={() => save("draft")}>
            Save draft
          </button>
          <button className="btn" onClick={() => save("issued")}>
            Issue invoice
          </button>
        </div>
      </div>

      <div className="editor-grid">
        <form className="card editor-form no-print" onSubmit={(e) => e.preventDefault()}>
          <label>
            Billing party
            <select value={invoice.billingPartyId} onChange={(e) => changeParty(e.target.value)}>
              {store.parties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.shortName}
                </option>
              ))}
            </select>
          </label>
          {party.locations.length > 1 && (
            <label>
              GST location
              <select value={invoice.locationId} onChange={(e) => patch({ locationId: e.target.value })}>
                {party.locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.label} · {loc.gstin}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            End client / service
            <select value={invoice.endClientId ?? ""} onChange={(e) => changeClient(e.target.value)}>
              <option value="">Select</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.streamLabel ? ` · ${c.streamLabel}` : ""}
                </option>
              ))}
            </select>
          </label>
          <div className="two">
            <label>
              Invoice number
              <input value={invoice.number} onChange={(e) => patch({ number: e.target.value })} />
            </label>
            <label>
              Invoice date
              <input type="date" value={invoice.date} onChange={(e) => patch({ date: e.target.value })} />
            </label>
          </div>
          <div className="two">
            <label>
              Service month
              <input type="month" value={invoice.invoiceMonth ?? ""} onChange={(e) => changeMonth(e.target.value)} />
            </label>
            <label>
              Tax treatment
              <select
                value={invoice.taxMode}
                onChange={(e) => patch({ taxMode: e.target.value as Invoice["taxMode"] })}
              >
                <option value="forward">Forward charge 5%</option>
                <option value="reverse">Reverse charge</option>
              </select>
            </label>
          </div>
          {party.template === "ttm" && (
            <div className="two">
              <label>
                Period from
                <input
                  type="date"
                  value={invoice.servicePeriodFrom ?? ""}
                  onChange={(e) => patch({ servicePeriodFrom: e.target.value })}
                />
              </label>
              <label>
                Period to
                <input
                  type="date"
                  value={invoice.servicePeriodTo ?? ""}
                  onChange={(e) => patch({ servicePeriodTo: e.target.value })}
                />
              </label>
            </div>
          )}
          <label>
            Subject / narration
            <input value={invoice.subject} onChange={(e) => patch({ subject: e.target.value })} />
          </label>

          <div className="line-head">
            <h3>Line items</h3>
            <button
              type="button"
              className="btn ghost small"
              onClick={() =>
                patch({
                  items: [...invoice.items, { id: uid("line"), description: "", amount: 0 }],
                })
              }
            >
              Add line
            </button>
          </div>
          {invoice.items.map((item, idx) => (
            <div className="line-row" key={item.id}>
              <textarea
                value={item.description}
                onChange={(e) =>
                  patch({
                    items: invoice.items.map((row) => (row.id === item.id ? { ...row, description: e.target.value } : row)),
                  })
                }
              />
              <input
                type="number"
                value={item.amount}
                onChange={(e) =>
                  patch({
                    items: invoice.items.map((row) =>
                      row.id === item.id ? { ...row, amount: Number(e.target.value) } : row,
                    ),
                  })
                }
              />
              {invoice.items.length > 1 && (
                <button
                  type="button"
                  className="btn ghost small"
                  onClick={() => patch({ items: invoice.items.filter((row) => row.id !== item.id) })}
                >
                  Remove
                </button>
              )}
              <span className="muted">#{idx + 1}</span>
            </div>
          ))}

          {party.extraCharges && (
            <div className="extras">
              <h3>Post-tax charges</h3>
              <div className="two">
                <label>
                  Driver allow day
                  <input
                    type="number"
                    value={invoice.extras.driverAllowDay}
                    onChange={(e) => patch({ extras: { ...invoice.extras, driverAllowDay: Number(e.target.value) } })}
                  />
                </label>
                <label>
                  Driver allow night
                  <input
                    type="number"
                    value={invoice.extras.driverAllowNight}
                    onChange={(e) => patch({ extras: { ...invoice.extras, driverAllowNight: Number(e.target.value) } })}
                  />
                </label>
                <label>
                  Toll / parking
                  <input
                    type="number"
                    value={invoice.extras.tollParking}
                    onChange={(e) => patch({ extras: { ...invoice.extras, tollParking: Number(e.target.value) } })}
                  />
                </label>
                <label>
                  Interstate permit
                  <input
                    type="number"
                    value={invoice.extras.interstatePermit}
                    onChange={(e) =>
                      patch({ extras: { ...invoice.extras, interstatePermit: Number(e.target.value) } })
                    }
                  />
                </label>
              </div>
            </div>
          )}

          <div className="totals-box">
            <div>
              <span>Taxable</span>
              <b>₹ {formatINR(totals.taxable)}</b>
            </div>
            <div>
              <span>GST</span>
              <b>₹ {formatINR(totals.taxTotal)}</b>
            </div>
            <div>
              <span>Grand total</span>
              <b>₹ {formatINR(totals.grandTotal)}</b>
            </div>
          </div>
        </form>

        <div className="preview-pane">
          <SheetPreview>
            <InvoiceDocument company={store.company} party={party} invoice={invoice} />
          </SheetPreview>
        </div>
      </div>
    </div>
  );
}

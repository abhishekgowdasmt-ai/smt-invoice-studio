import { useState } from "react";
import { NdcDocument } from "../components/NdcDocument";
import { SheetPreview } from "../components/SheetPreview";
import { todayISO } from "../lib/dates";
import { uid } from "../lib/money";
import { useStore } from "../store";

export function NdcPage() {
  const store = useStore();
  const parties = store.parties.filter((p) => p.ndcEnabled);
  const [partyId, setPartyId] = useState(parties[0]?.id ?? "");
  const [invoiceMonth, setInvoiceMonth] = useState("2026-12");
  const [paidUptoMonth, setPaidUptoMonth] = useState("2026-11");
  const [activeId, setActiveId] = useState(store.ndcs[0]?.id ?? "");
  const party = store.partyById(partyId);
  const active = store.ndcs.find((n) => n.id === activeId);

  return (
    <div className="page">
      <div className="page-head no-print">
        <div>
          <p className="eyebrow">Compliance</p>
          <h1>No Dues Certificates</h1>
          <p className="lede">Berggruen invoices were issued with an NDC. Generate the same certificate here.</p>
        </div>
        {active && (
          <button className="btn" onClick={() => window.print()}>
            Print / PDF
          </button>
        )}
      </div>
      <div className="editor-grid">
        <div className="card no-print">
          <label>
            Billing party
            <select value={partyId} onChange={(e) => setPartyId(e.target.value)}>
              {parties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.shortName}
                </option>
              ))}
            </select>
          </label>
          <label>
            Invoices raised up to
            <input type="month" value={invoiceMonth} onChange={(e) => setInvoiceMonth(e.target.value)} />
          </label>
          <label>
            Payments received up to
            <input type="month" value={paidUptoMonth} onChange={(e) => setPaidUptoMonth(e.target.value)} />
          </label>
          <button
            className="btn"
            onClick={() => {
              const ndc = {
                id: uid("ndc"),
                billingPartyId: partyId,
                date: todayISO(),
                invoiceMonth,
                paidUptoMonth,
                status: "issued" as const,
                createdAt: new Date().toISOString(),
              };
              store.saveNdc(ndc);
              setActiveId(ndc.id);
            }}
          >
            Generate NDC
          </button>
          <div className="ndc-list">
            {store.ndcs.map((ndc) => (
              <button key={ndc.id} className={ndc.id === activeId ? "active" : ""} onClick={() => setActiveId(ndc.id)}>
                {store.partyById(ndc.billingPartyId)?.shortName} · {ndc.date}
              </button>
            ))}
          </div>
        </div>
        <div className="preview-pane">
          {active && party && (
            <SheetPreview>
              <NdcDocument
                company={store.company}
                party={store.partyById(active.billingPartyId) ?? party}
                ndc={active}
              />
            </SheetPreview>
          )}
        </div>
      </div>
    </div>
  );
}

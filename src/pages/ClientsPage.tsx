import { useState } from "react";
import { Link } from "react-router-dom";
import { uid } from "../lib/money";
import { useStore } from "../store";
import type { BillingParty, EndClient } from "../types";

export function ClientsPage() {
  const store = useStore();
  const [partyId, setPartyId] = useState(store.parties[0]?.id ?? "");
  const party = store.partyById(partyId);
  const clients = store.endClients.filter((c) => c.billingPartyId === partyId);
  const [draft, setDraft] = useState<EndClient | null>(null);

  function saveParty(next: BillingParty) {
    store.saveParty(next);
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Masters</p>
          <h1>Clients & billing parties</h1>
          <p className="lede">Traveltime, Golden Ikon, Srinivasa, ITER, VTT and Berggruen are already loaded from your invoices.</p>
        </div>
      </div>
      <div className="client-layout">
        <div className="card">
          {store.parties.map((p) => (
            <button
              key={p.id}
              className={`party-pick ${p.id === partyId ? "active" : ""}`}
              onClick={() => setPartyId(p.id)}
            >
              <strong>{p.shortName}</strong>
              <span>{p.locations.map((l) => l.label).join(" · ")}</span>
            </button>
          ))}
        </div>
        {party && (
          <div className="stack">
            <div className="card">
              <div className="card-head">
                <h2>{party.name}</h2>
                <Link className="btn small" to={`/invoices/new?party=${party.id}`}>
                  Invoice this party
                </Link>
              </div>
              <div className="two">
                <label>
                  Series prefix
                  <input
                    value={party.seriesPrefix}
                    onChange={(e) => saveParty({ ...party, seriesPrefix: e.target.value })}
                  />
                </label>
                <label>
                  Next number
                  <input
                    type="number"
                    value={party.nextNumber}
                    onChange={(e) => saveParty({ ...party, nextNumber: Number(e.target.value) })}
                  />
                </label>
              </div>
              {party.locations.map((loc) => (
                <div key={loc.id} className="loc-card">
                  <strong>
                    {loc.label} · {loc.gstin}
                  </strong>
                  <div>{loc.addressLines.join(", ")}</div>
                  <div>
                    {loc.state} ({loc.stateCode})
                  </div>
                </div>
              ))}
            </div>
            <div className="card">
              <div className="card-head">
                <h2>Service accounts</h2>
                <button
                  className="btn small"
                  onClick={() =>
                    setDraft({
                      id: uid("cli"),
                      name: "",
                      billingPartyId: party.id,
                      defaultDescription: "Cab Hire Charges",
                    })
                  }
                >
                  Add account
                </button>
              </div>
              <table className="data">
                <thead>
                  <tr>
                    <th>Account</th>
                    <th>Default description</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((client) => (
                    <tr key={client.id}>
                      <td>
                        {client.name}
                        {client.streamLabel ? ` · ${client.streamLabel}` : ""}
                      </td>
                      <td className="pre">{client.defaultDescription}</td>
                      <td>
                        <Link to={`/invoices/new?party=${party.id}&client=${client.id}`}>Raise</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {draft && (
                <div className="draft-box">
                  <input
                    placeholder="Account name"
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  />
                  <input
                    placeholder="Default description"
                    value={draft.defaultDescription}
                    onChange={(e) => setDraft({ ...draft, defaultDescription: e.target.value })}
                  />
                  <button
                    className="btn"
                    onClick={() => {
                      if (!draft.name.trim()) return;
                      store.saveEndClient(draft);
                      setDraft(null);
                    }}
                  >
                    Save account
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

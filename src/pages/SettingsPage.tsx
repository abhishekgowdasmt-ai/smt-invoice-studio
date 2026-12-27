import { useState } from "react";
import { useStore } from "../store";
import type { AppState, Company } from "../types";

export function SettingsPage() {
  const store = useStore();
  const [company, setCompany] = useState<Company>(store.company);

  function field<K extends keyof Company>(key: K, value: Company[K]) {
    setCompany((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Company</p>
          <h1>Settings</h1>
        </div>
        <button className="btn" onClick={() => store.saveCompany(company)}>
          Save company
        </button>
      </div>
      <div className="card settings-grid">
        {(
          [
            ["name", "Legal name"],
            ["address", "Address"],
            ["pan", "PAN"],
            ["gstin", "GSTIN"],
            ["phone1", "Phone 1"],
            ["phone2", "Phone 2"],
            ["email", "Email"],
            ["website", "Website"],
            ["bankName", "Bank"],
            ["accountName", "Account name"],
            ["accountNo", "Account number"],
            ["ifsc", "IFSC"],
            ["branch", "Branch"],
            ["signatory", "Signatory"],
            ["designation", "Designation"],
          ] as [keyof Company, string][]
        ).map(([key, label]) => (
          <label key={key}>
            {label}
            <input value={company[key]} onChange={(e) => field(key, e.target.value)} />
          </label>
        ))}
      </div>
      <div className="card backup-row">
        <div>
          <h2>Backup</h2>
          <p>Invoices stay in this browser. Export a JSON backup before switching machines.</p>
        </div>
        <div className="head-actions">
          <button className="btn ghost" onClick={() => store.backup()}>
            Export JSON
          </button>
          <label className="btn ghost">
            Import JSON
            <input
              type="file"
              accept="application/json"
              hidden
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const parsed = JSON.parse(await file.text()) as AppState;
                store.restore(parsed);
              }}
            />
          </label>
          <button
            className="btn ghost"
            onClick={() => {
              if (confirm("Restore the original invoices extracted from your PDFs?")) store.reset();
            }}
          >
            Reset seed data
          </button>
        </div>
      </div>
    </div>
  );
}

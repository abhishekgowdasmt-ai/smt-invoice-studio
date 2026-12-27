import { Link, useNavigate, useParams } from "react-router-dom";
import { InvoiceDocument } from "../components/InvoiceDocument";
import { SheetPreview } from "../components/SheetPreview";
import { useStore } from "../store";

export function InvoiceViewPage() {
  const { id } = useParams();
  const store = useStore();
  const navigate = useNavigate();
  const invoice = id ? store.invoiceById(id) : undefined;
  const party = invoice ? store.partyById(invoice.billingPartyId) : undefined;

  if (!invoice || !party) {
    return (
      <div className="page">
        <h1>Invoice not found</h1>
        <Link to="/invoices">Back to register</Link>
      </div>
    );
  }

  return (
    <div className="page view-page">
      <div className="page-head no-print">
        <div>
          <p className="eyebrow">{party.shortName}</p>
          <h1>{invoice.number}</h1>
        </div>
        <div className="head-actions">
          <Link className="btn ghost" to="/invoices">
            Register
          </Link>
          <Link className="btn ghost" to={`/invoices/${invoice.id}/edit`}>
            Edit
          </Link>
          <button
            className="btn ghost"
            onClick={() => {
              const copy = store.duplicateInvoice(invoice.id);
              if (!copy) return;
              store.saveInvoice(copy, true);
              navigate(`/invoices/${copy.id}/edit`);
            }}
          >
            Duplicate
          </button>
          {invoice.status !== "paid" && (
            <button className="btn ghost" onClick={() => store.setInvoiceStatus(invoice.id, "paid")}>
              Mark paid
            </button>
          )}
          <button className="btn" onClick={() => window.print()}>
            Print / PDF
          </button>
        </div>
      </div>
      <div className="preview-pane single">
        <SheetPreview>
          <InvoiceDocument company={store.company} party={party} invoice={invoice} />
        </SheetPreview>
      </div>
    </div>
  );
}

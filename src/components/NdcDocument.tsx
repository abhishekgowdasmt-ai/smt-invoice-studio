import { monthLabel } from "../lib/dates";
import type { BillingParty, Company, NdcCertificate } from "../types";
import { Letterhead } from "./Letterhead";

function prettyDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function NdcDocument({
  company,
  party,
  ndc,
}: {
  company: Company;
  party: BillingParty;
  ndc: NdcCertificate;
}) {
  const invoiceMonth = monthLabel(ndc.invoiceMonth).toUpperCase();
  const paidMonth = monthLabel(ndc.paidUptoMonth).toUpperCase();
  const partyName = party.name.replace("Pvt. Ltd.", "Private Limited");

  return (
    <Letterhead company={company}>
      <div className="ndc-sheet">
        <div className="ndc-date">Date: {prettyDate(ndc.date)}</div>
        <div className="ndc-to">
          To,
          <br />
          The Branch Manager
          <br />
          {partyName}
          <br />
          Bangalore - 560048
        </div>
        <h2>Subject: No Dues Confirmation Certificate</h2>
        <p>Dear Sir/Madam,</p>
        <p>
          I/We, {company.name}, having registered address at {company.address}, do hereby acknowledge, confirm, and
          declare as under.
        </p>
        <ol>
          <li>
            I/We have raised all invoices towards {partyName} for the services rendered up to and including the service
            month of {invoiceMonth}.
          </li>
          <li>
            I/We have duly received full and final payments against all such invoices raised by me/us, including the
            service month of {paidMonth}.
          </li>
          <li>
            I/We have received communication from the Company containing invoice-wise payment details, including advance
            payments adjusted against invoices and the final settlement process.
          </li>
          <li>
            I/We hereby confirm that any advance payment made by the Company on my/our behalf to a vendor for supply of
            fuel shall be treated as payment to me/us for the service month in which such fuel is consumed, and the said
            amount shall be deducted from my/our invoice of that month.
          </li>
          <li>
            I/We further confirm that if any advance processed to me/us or on my/our behalf is not fully recovered in the
            same service month, the company shall have the absolute right to deduct the balance from my/our future
            invoices or call upon me/us to refund such advance immediately.
          </li>
          <li>
            I/We confirm that I/we have received the details of all such advance payments made by the Company whether
            directly to me/us or to the fuel provider on my/our behalf, and I/we have no dispute whatsoever regarding such
            payments. These payments shall be deemed valid payments made to me/us.
          </li>
          <li>
            No invoices, claims, charges, or demands of any nature whatsoever remain pending to be raised or recovered by
            me/us in respect of services rendered to the Company up to and including the service month of {paidMonth}.
          </li>
        </ol>
        <p>
          Accordingly, I/We confirm that there are no dues whatsoever outstanding or payable by {partyName} to me/us for
          the aforesaid period, and I/We shall not, now or at any future date, raise any further claim in respect thereof.
        </p>
        <p>
          This confirmation is submitted voluntarily as an NDC up to the service month of {paidMonth}, and shall be final,
          binding, and conclusive upon me/us, our successors, legal representatives, and permitted assigns.
        </p>
        <div className="lh-sign ndc-sign">
          <p>For {company.name}</p>
          <div className="lh-sign-space" />
          <strong>Authorised Signatory</strong>
          <span>
            {company.signatory} · {company.designation}
          </span>
        </div>
      </div>
    </Letterhead>
  );
}

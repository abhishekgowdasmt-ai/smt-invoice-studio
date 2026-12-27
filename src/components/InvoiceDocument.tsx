import { formatDateIN, monthLabel, monthShort } from "../lib/dates";
import { computeTotals } from "../lib/invoiceMath";
import { amountInWords, formatINR } from "../lib/money";
import type { BillingParty, ClientLocation, Company, Invoice } from "../types";
import { Letterhead } from "./Letterhead";

interface Props {
  company: Company;
  party: BillingParty;
  invoice: Invoice;
}

function locationOf(party: BillingParty, invoice: Invoice): ClientLocation {
  return party.locations.find((l) => l.id === invoice.locationId) ?? party.locations[0];
}

function docDate(iso: string) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  const mon = new Date(y, (m || 1) - 1, d || 1).toLocaleDateString("en-GB", { month: "short" });
  return `${String(d).padStart(2, "0")}-${mon}-${String(y).slice(-2)}`;
}

function rupee(n: number) {
  return `₹ ${formatINR(n)}`;
}

export function InvoiceDocument({ company, party, invoice }: Props) {
  const loc = locationOf(party, invoice);
  const totals = computeTotals(invoice, party);
  const reverse = invoice.taxMode === "reverse";
  const period =
    invoice.servicePeriodFrom && invoice.servicePeriodTo
      ? `${formatDateIN(invoice.servicePeriodFrom)} to ${formatDateIN(invoice.servicePeriodTo)}`
      : invoice.invoiceMonth
        ? monthLabel(invoice.invoiceMonth)
        : "";

  const extraRows = party.extraCharges
    ? ([
        ["Driver's Allow Day", invoice.extras.driverAllowDay],
        ["Driver's Allow Night", invoice.extras.driverAllowNight],
        ["Toll/Parking", invoice.extras.tollParking],
        ["Interstate permit charges", invoice.extras.interstatePermit],
      ] as [string, number][])
    : [];

  return (
    <Letterhead company={company}>
      <div className="lh-box">
        <div className="lh-title">TAX INVOICE</div>

        <div className="lh-split">
          <div className="lh-cell">
            <strong>{company.name}</strong>
            <p>Address: {company.address}</p>
            <p>PAN no: - {company.pan}</p>
            <p>GST No. - {company.gstin}</p>
            <p>State of Service: {company.state}</p>
            <p>SAC Code- {company.sac}</p>
            <p>State Code- {company.stateCode}</p>
          </div>
          <div className="lh-cell lh-meta">
            <p>
              <span>Invoice No.</span>
              <b>: {invoice.number}</b>
            </p>
            <p>
              <span>Date</span>
              <b>: {docDate(invoice.date)}</b>
            </p>
            <p>
              <span>Reverse Charge Applicable (Y/N)</span>
              <b>: {reverse ? "Y" : "N"}</b>
            </p>
            {party.template === "bcr" && (
              <>
                <p>
                  <span>Inv. Month</span>
                  <b>: {invoice.invoiceMonth ? monthShort(invoice.invoiceMonth).replace(" ", "'") : "—"}</b>
                </p>
                <p>
                  <span>Grace Period</span>
                  <b>: {party.gracePeriod || "0 Days"}</b>
                </p>
                <p>
                  <span>Method of Payment</span>
                  <b>: {party.methodOfPayment || "Online RTGS/NEFT"}</b>
                </p>
              </>
            )}
          </div>
        </div>

        <div className="lh-split">
          <div className="lh-cell">
            <strong>To</strong>
            <p>
              <b>{party.name}</b>
            </p>
            {loc.addressLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p>GSTIN/UIN: {loc.gstin}</p>
            {loc.pan && <p>PAN: {loc.pan}</p>}
            <p>
              State Name : {loc.state}, Code : {loc.stateCode}
            </p>
          </div>
          <div className="lh-cell lh-meta">
            {period && (
              <p>
                <span>Service period</span>
                <b>{period}</b>
              </p>
            )}
            {invoice.endClientName && (
              <p>
                <span>Client Name</span>
                <b>{invoice.endClientName}</b>
              </p>
            )}
            <p>
              <span>HSN/SAC</span>
              <b>{company.sac}</b>
            </p>
            <p>
              <span>Place of Supply</span>
              <b>
                {loc.state} ({loc.stateCode})
              </b>
            </p>
          </div>
        </div>

        {invoice.subject && party.template === "srt" && (
          <div className="lh-subject">
            <b>Sub:-</b> {invoice.subject}
            <div>(Enclosed here Travel Bill Details Statement)</div>
          </div>
        )}

        <table className="lh-table">
          <thead>
            <tr>
              <th className="sl">Sl. No.</th>
              <th>Description of services</th>
              <th className="amt">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, idx) => (
              <tr key={item.id} className="lh-item">
                <td className="sl">{idx + 1}</td>
                <td className="pre">{item.description}</td>
                <td className="amt">{rupee(item.amount)}</td>
              </tr>
            ))}
            {!reverse && (
              <>
                <tr className="lh-total">
                  <td />
                  <td>Total</td>
                  <td className="amt">{rupee(totals.taxable)}</td>
                </tr>
                {totals.interstate ? (
                  <tr className="lh-total">
                    <td />
                    <td>IGST 5%</td>
                    <td className="amt">{rupee(totals.igst)}</td>
                  </tr>
                ) : (
                  <>
                    <tr className="lh-total">
                      <td />
                      <td>CGST 2.5%</td>
                      <td className="amt">{rupee(totals.cgst)}</td>
                    </tr>
                    <tr className="lh-total">
                      <td />
                      <td>SGST 2.5%</td>
                      <td className="amt">{rupee(totals.sgst)}</td>
                    </tr>
                  </>
                )}
                <tr className="lh-total">
                  <td />
                  <td>Sub Total</td>
                  <td className="amt">{rupee(totals.subTotal)}</td>
                </tr>
              </>
            )}
            {reverse && party.template === "srt" && (
              <>
                <tr className="lh-total">
                  <td />
                  <td>Amount</td>
                  <td className="amt">{rupee(totals.taxable)}</td>
                </tr>
                <tr className="lh-total">
                  <td />
                  <td>CGST 0%</td>
                  <td className="amt">-</td>
                </tr>
                <tr className="lh-total">
                  <td />
                  <td>SGST 0%</td>
                  <td className="amt">-</td>
                </tr>
              </>
            )}
            {extraRows.map(([label, value]) => (
              <tr key={label} className="lh-total">
                <td />
                <td>{label}</td>
                <td className="amt">{rupee(value || 0)}</td>
              </tr>
            ))}
            <tr className="lh-grand">
              <td />
              <td>Grand Total</td>
              <td className="amt">{rupee(totals.grandTotal)}</td>
            </tr>
            <tr className="lh-words">
              <td colSpan={3}>
                <div>Amount Chargeable (in words)</div>
                <b>{amountInWords(totals.grandTotal)}</b>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="lh-declare">
        <b>Declaration</b>
        {reverse ? (
          <p>
            {company.name} have opted to pay GST @ 5%. GST under reverse charge mechanism is payable by{" "}
            {(party.reverseChargePayee || party.name).replace(/\.$/, "")}.
          </p>
        ) : (
          <p>
            We declare that this invoice shows the actual price of the goods described and that all particulars are true
            and correct.
          </p>
        )}
        {party.template === "srt" && (
          <p>
            Note: GST paid by service Receiver vide G.O. No.13/2017. SAC Code: {company.sac}
          </p>
        )}
        {party.template === "bcr" && (
          <p>
            Payment by Cheque / DD / RTGS in favour of {company.name}. For clarifications contact {company.signatory},{" "}
            {company.phone2}.
          </p>
        )}
      </div>

      <div className="lh-close">
        <div>
          <b>Account Details</b>
          <p>Bank : {company.bankName}</p>
          <p>Account Holder Name: {company.accountName}</p>
          <p>Account No : {company.accountNo}</p>
          <p>IFSC CODE : {company.ifsc}</p>
          <p>Branch: {company.branch}</p>
        </div>
        <div className="lh-sign">
          <p>For {company.name}</p>
          <div className="lh-sign-space" />
          <strong>Authorised Signatory</strong>
          <span>
            {company.signatory}
            <br />
            {company.designation}
          </span>
        </div>
      </div>
    </Letterhead>
  );
}

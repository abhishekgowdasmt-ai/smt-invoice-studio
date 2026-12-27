import { displayPeriod, formatDateIN, monthLabel } from "../lib/dates";
import { computeTotals } from "../lib/invoiceMath";
import { amountInWords, formatINR } from "../lib/money";
import type { BillingParty, ClientLocation, Company, Invoice } from "../types";

interface Props {
  company: Company;
  party: BillingParty;
  invoice: Invoice;
}

function locationOf(party: BillingParty, invoice: Invoice): ClientLocation {
  return party.locations.find((l) => l.id === invoice.locationId) ?? party.locations[0];
}

function Header({ company }: { company: Company }) {
  return (
    <header className="inv-header">
      <div className="inv-swoosh" />
      <div className="inv-brand">
        <img src="/brand/logo.png" alt="SMT" />
        <div>
          <div className="inv-brand-name">
            <span>SHREE</span> <em>MARUTHI</em> <span>TRAVELS</span>
          </div>
          <div className="inv-brand-rule" />
          <div className="inv-gstin">GSTIN: {company.gstin}</div>
        </div>
      </div>
    </header>
  );
}

function Footer({ company }: { company: Company }) {
  return (
    <footer className="inv-footer">
      <div className="inv-contacts">
        <span>{company.phone1}</span>
        <span>{company.phone2}</span>
        <span>{company.email}</span>
        <span>{company.website}</span>
      </div>
      <div className="inv-footer-bar">{company.address}</div>
    </footer>
  );
}

function Stamp({ company }: { company: Company }) {
  return (
    <div className="inv-sign">
      <div>For {company.name}</div>
      <div className="stamp" aria-hidden>
        <div className="stamp-ring">
          <span>SHREE MARUTHI TRAVELS</span>
          <strong>Bangalore</strong>
          <small>560 061</small>
        </div>
        <i className="stamp-sign" />
      </div>
      <div>Authorised Signatory</div>
    </div>
  );
}

function Bank({ company }: { company: Company }) {
  return (
    <div className="inv-bank">
      <strong>Account Details</strong>
      <div>Account Holder Name: {company.accountName}</div>
      <div>Bank : {company.bankName}</div>
      <div>Account No : {company.accountNo}</div>
      <div>IFSC CODE : {company.ifsc}</div>
      <div>Branch: {company.branch}</div>
    </div>
  );
}

export function InvoiceDocument({ company, party, invoice }: Props) {
  const loc = locationOf(party, invoice);
  const totals = computeTotals(invoice, party);
  const month = invoice.invoiceMonth ? monthLabel(invoice.invoiceMonth) : "";

  return (
    <article className={`invoice-sheet template-${party.template}`}>
      <Header company={company} />
      <h1>TAX INVOICE</h1>

      {party.template === "srt" && (
        <SrtBody company={company} party={party} invoice={invoice} loc={loc} totals={totals} />
      )}
      {party.template === "ttm" && (
        <TtmBody company={company} party={party} invoice={invoice} loc={loc} totals={totals} />
      )}
      {party.template === "gi" && (
        <GiBody company={company} party={party} invoice={invoice} loc={loc} totals={totals} />
      )}
      {party.template === "billto" && (
        <BillToBody company={company} party={party} invoice={invoice} loc={loc} totals={totals} />
      )}
      {party.template === "bcr" && (
        <BcrBody company={company} party={party} invoice={invoice} loc={loc} totals={totals} month={month} />
      )}

      <div className="inv-bottom">
        {party.template !== "bcr" && party.template !== "srt" && <Bank company={company} />}
        <Stamp company={company} />
      </div>
      <Footer company={company} />
    </article>
  );
}

function TaxRows({
  totals,
  reverse,
}: {
  totals: ReturnType<typeof computeTotals>;
  reverse: boolean;
}) {
  if (reverse) {
    return (
      <>
        <tr>
          <td colSpan={2}>CGST 2.5%</td>
          <td>₹ {formatINR(0)}</td>
        </tr>
        <tr>
          <td colSpan={2}>SGST/UTGST 2.5%</td>
          <td>₹ {formatINR(0)}</td>
        </tr>
      </>
    );
  }
  if (totals.interstate) {
    return (
      <tr>
        <td colSpan={2}>IGST 5%</td>
        <td>₹ {formatINR(totals.igst)}</td>
      </tr>
    );
  }
  return (
    <>
      <tr>
        <td colSpan={2}>CGST 2.5%</td>
        <td>₹ {formatINR(totals.cgst)}</td>
      </tr>
      <tr>
        <td colSpan={2}>SGST/UTGST 2.5%</td>
        <td>₹ {formatINR(totals.sgst)}</td>
      </tr>
    </>
  );
}

function ExtraRows({ invoice }: { invoice: Invoice }) {
  const rows = [
    ["Driver's Allow Day", invoice.extras.driverAllowDay],
    ["Driver's Allow Night", invoice.extras.driverAllowNight],
    ["Toll/Parking", invoice.extras.tollParking],
    ["Interstate permit charges", invoice.extras.interstatePermit],
  ] as const;
  const visible = rows.filter(([, value]) => value);
  if (!visible.length) return null;
  return (
    <>
      {visible.map(([label, value]) => (
        <tr key={label}>
          <td colSpan={2}>{label}</td>
          <td>₹ {formatINR(value || 0)}</td>
        </tr>
      ))}
    </>
  );
}

function TtmBody({
  company,
  party,
  invoice,
  loc,
  totals,
}: Props & { loc: ClientLocation; totals: ReturnType<typeof computeTotals> }) {
  return (
    <>
      <table className="inv-meta">
        <tbody>
          <tr>
            <td>
              <strong>{company.name}</strong>
              <div>Address: {company.address}</div>
              <div>PAN no :- {company.pan}</div>
              <div>GST No.: {company.gstin}</div>
              <div>State of Service: {company.state}</div>
              <div>SAC Code:-{company.sac}</div>
              <div>State Code:- {company.stateCode}</div>
            </td>
            <td>
              <div>
                Invoice No. <b>{invoice.number}</b>
              </div>
              <div>
                Date <b>{formatDateIN(invoice.date, "long")}</b>
              </div>
            </td>
          </tr>
          <tr>
            <td>
              <strong>To</strong>
              <div>
                <b>{party.name}</b>
              </div>
              {loc.addressLines.map((line) => (
                <div key={line}>{line}</div>
              ))}
              <div>GSTIN/UIN: {loc.gstin}</div>
              <div>
                State Name : {loc.state}, Code : {loc.stateCode}
              </div>
            </td>
            <td>
              <div>
                Service period <b>{displayPeriod(invoice.servicePeriodFrom, invoice.servicePeriodTo)}</b>
              </div>
              <div>
                Client Name <b>{invoice.endClientName}</b>
              </div>
              <div>
                HSN/SAC <b>{company.sac}</b>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <table className="inv-lines">
        <thead>
          <tr>
            <th>Sl. No.</th>
            <th>Description of services</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, idx) => (
            <tr key={item.id}>
              <td>{idx + 1}</td>
              <td className="pre">{item.description}</td>
              <td>₹ {formatINR(item.amount)}</td>
            </tr>
          ))}
          <tr>
            <td colSpan={2}>Total</td>
            <td>₹ {formatINR(totals.taxable)}</td>
          </tr>
          <TaxRows totals={totals} reverse={invoice.taxMode === "reverse"} />
          <ExtraRows invoice={invoice} />
          <tr className="grand">
            <td colSpan={2}>Grand Total</td>
            <td>₹ {formatINR(totals.grandTotal)}</td>
          </tr>
        </tbody>
      </table>
      <div className="inv-words">
        <b>Amount Chargeable (in words)</b>
        <div>{amountInWords(totals.grandTotal)}</div>
      </div>
      <div className="inv-decl">
        <b>Declaration</b>
        <div>We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.</div>
      </div>
    </>
  );
}

function GiBody({
  company,
  party,
  invoice,
  loc,
  totals,
}: Props & { loc: ClientLocation; totals: ReturnType<typeof computeTotals> }) {
  return (
    <>
      <table className="inv-meta">
        <tbody>
          <tr>
            <td>
              <strong>{company.name}</strong>
              <div>Address: {company.address}</div>
              <div>PAN no :- {company.pan}</div>
              <div>GST No.: {company.gstin}</div>
              <div>State of Service: {company.state}</div>
              <div>SAC Code:-{company.sac}</div>
              <div>State Code:- {company.stateCode}</div>
            </td>
            <td>
              <div>
                Invoice No : <b>{invoice.number}</b>
              </div>
              <div>
                Date: <b>{formatDateIN(invoice.date)}</b>
              </div>
              <div>
                Reverse Charge Applicable (Y/N): <b>{invoice.taxMode === "reverse" ? "Y" : "N"}</b>
              </div>
            </td>
          </tr>
          <tr>
            <td colSpan={2}>
              <strong>To</strong>
              <div>
                <b>{party.name}</b>
              </div>
              {loc.addressLines.map((line) => (
                <div key={line}>{line}</div>
              ))}
              <div>GSTIN/UIN: {loc.gstin}</div>
              <div>
                State Name : {loc.state}, Code : {loc.stateCode}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <table className="inv-lines">
        <thead>
          <tr>
            <th>Sl. No.</th>
            <th>Description of services</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, idx) => (
            <tr key={item.id}>
              <td>{idx + 1}</td>
              <td className="pre tall">{item.description}</td>
              <td>₹ {formatINR(item.amount)}</td>
            </tr>
          ))}
          <tr className="grand">
            <td colSpan={2}>Grand Total</td>
            <td>₹ {formatINR(totals.grandTotal)}</td>
          </tr>
        </tbody>
      </table>
      <div className="inv-words">Inwards: {amountInWords(totals.grandTotal)}</div>
      <p className="inv-decl">
        Declaration:- {company.name} have opted to pay GST @ 5% GST under reverse charge mechanism is payable by{" "}
        {party.reverseChargePayee || party.name}.
      </p>
    </>
  );
}

function BillToBody({
  company,
  party,
  invoice,
  loc,
  totals,
}: Props & { loc: ClientLocation; totals: ReturnType<typeof computeTotals> }) {
  return (
    <>
      <table className="inv-meta">
        <tbody>
          <tr>
            <td>
              <strong>Supplier Name</strong>
              <div>
                <b>{company.name}</b>
              </div>
              <div>Address: {company.address}</div>
              <div>PAN no :- {company.pan}</div>
              <div>GST No.: {company.gstin}</div>
              <div>State of Service: {company.state}</div>
              <div>State Code:- {company.stateCode}</div>
            </td>
            <td>
              <div>
                Invoice No : <b>{invoice.number}</b>
              </div>
              <div>
                Date: <b>{formatDateIN(invoice.date, "dot")}</b>
              </div>
            </td>
          </tr>
          <tr>
            <td colSpan={2}>
              <strong>Bill To</strong>
              <div>Name: {party.name}</div>
              <div>Address: {loc.addressLines.join(" ")}</div>
              <div>State Code:- {loc.stateCode}</div>
              <div>GST No.: {loc.gstin}</div>
              <div className="sac">SAC Code:-{company.sac}</div>
            </td>
          </tr>
        </tbody>
      </table>
      <table className="inv-lines">
        <thead>
          <tr>
            <th>Sl. No.</th>
            <th>Description of services</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, idx) => (
            <tr key={item.id}>
              <td>{idx + 1}</td>
              <td className="pre">{item.description}</td>
              <td>₹ {formatINR(item.amount)}</td>
            </tr>
          ))}
          <tr>
            <td colSpan={2}>Total</td>
            <td>₹ {formatINR(totals.taxable)}</td>
          </tr>
          <TaxRows totals={totals} reverse={invoice.taxMode === "reverse"} />
          <tr className="grand">
            <td colSpan={2}>Grand Total</td>
            <td>₹ {formatINR(totals.grandTotal)}</td>
          </tr>
        </tbody>
      </table>
      <div className="inv-words">
        <b>Amount Chargeable (in words)</b>
        <div>{amountInWords(totals.grandTotal)}</div>
      </div>
      <p className="inv-decl">
        Declaration:- {company.name} have opted to pay GST @ 5% GST under reverse charge mechanism is payable by{" "}
        {party.reverseChargePayee || party.name}
      </p>
    </>
  );
}

function SrtBody({
  company,
  party,
  invoice,
  loc,
  totals,
}: Props & { loc: ClientLocation; totals: ReturnType<typeof computeTotals> }) {
  return (
    <>
      <div className="srt-top">
        <div>
          Invoice Date: <b>{formatDateIN(invoice.date, "long")}</b>
        </div>
        <div>
          Invoice No.: <b>{invoice.number}</b>
        </div>
      </div>
      <div className="srt-parties">
        <div>
          <div>From,</div>
          <strong>{company.name}</strong>
          <div>Address: {company.address}</div>
          <div className="mt">Reverse Charges applicable: {invoice.taxMode === "reverse" ? "Yes" : "No"}</div>
          <div>GSTIN: {company.gstin}</div>
          <div>PAN: {company.pan}</div>
        </div>
        <div>
          <div>To,</div>
          <strong>{party.name}</strong>
          {loc.addressLines.map((line) => (
            <div key={line}>{line}</div>
          ))}
          <div className="mt">GSTIN: {loc.gstin}</div>
          <div>PAN: {loc.pan || loc.gstin.slice(2, 12)}</div>
        </div>
      </div>
      <p className="srt-sub">
        Sub:- {invoice.subject || `Employee Transportation Service Cabs Bill For The Month Of ${monthLabel(invoice.invoiceMonth || "")}`}
        <br />
        (Enclosed here Travel Bill Details Statement)
      </p>
      <table className="inv-lines srt">
        <thead>
          <tr>
            <th>Sl. No.</th>
            <th>Service Location</th>
            <th>Hire Amount</th>
            <th>Sub Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, idx) => (
            <tr key={item.id}>
              <td>{idx + 1}</td>
              <td>{item.description}</td>
              <td>₹ {formatINR(item.amount, 0)}</td>
              <td>₹ {formatINR(item.amount, 0)}</td>
            </tr>
          ))}
          <tr>
            <td colSpan={3}>Amount</td>
            <td>₹ {formatINR(totals.taxable, 0)}</td>
          </tr>
          <tr>
            <td colSpan={3}>CGST {invoice.taxMode === "reverse" ? "0%" : "2.5%"}</td>
            <td>{invoice.taxMode === "reverse" ? "" : `₹ ${formatINR(totals.cgst)}`}</td>
          </tr>
          <tr>
            <td colSpan={3}>SGST {invoice.taxMode === "reverse" ? "0%" : "2.5%"}</td>
            <td>{invoice.taxMode === "reverse" ? "" : `₹ ${formatINR(totals.sgst)}`}</td>
          </tr>
          <tr className="grand">
            <td colSpan={3}>Grand Total</td>
            <td>₹ {formatINR(totals.grandTotal, 0)}</td>
          </tr>
        </tbody>
      </table>
      <p>(Rupees: {amountInWords(totals.grandTotal)})</p>
      <p>
        Note: GST paid by service Receiver vide G.O. No.13/2017
        <br />
        SAC Code: {company.sac}
      </p>
      <div className="inv-bank">
        <strong>Bank Details</strong>
        <div>Bank Name: {company.bankName}</div>
        <div>Account No: {company.accountNo}</div>
        <div>IFSC Code: {company.ifsc}</div>
        <div>Branch Address : {company.branch}</div>
      </div>
    </>
  );
}

function BcrBody({
  company,
  party,
  invoice,
  loc,
  totals,
  month,
}: Props & { loc: ClientLocation; totals: ReturnType<typeof computeTotals>; month: string }) {
  return (
    <>
      <table className="inv-meta">
        <tbody>
          <tr>
            <td>
              <div>From,</div>
              <strong>{company.name}</strong>
              <div>Address: {company.address}</div>
              <div>Karnataka, India</div>
              <div>GST No.: {company.gstin}</div>
              <div className="mt">To,</div>
              <strong>{party.name}</strong>
              <div>Address: {loc.addressLines.join(" ")}</div>
              <div>GST No. :{loc.gstin}</div>
              <div>HSN / SAC Code:-{company.sac}</div>
              <div className="mt">
                <b>Customer Name: {invoice.endClientName}</b>
              </div>
            </td>
            <td>
              <div>Invoice No. : {invoice.number}</div>
              <div>Invoice Date : {formatDateIN(invoice.date, "dot")}</div>
              <div>Inv. Month : {month.split(" ")[0] || month}</div>
              <div>Grace Period : {party.gracePeriod || "0 Days"}</div>
              <div>Method of Payment : {party.methodOfPayment || "Online RTGS/NEFT"}</div>
            </td>
          </tr>
        </tbody>
      </table>
      <table className="inv-lines">
        <thead>
          <tr>
            <th>Sl. No.</th>
            <th>Description of services</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, idx) => (
            <tr key={item.id}>
              <td>{idx + 1}</td>
              <td className="pre">{item.description}</td>
              <td>₹ {formatINR(item.amount)}</td>
            </tr>
          ))}
          <tr>
            <td colSpan={2}>Base Value</td>
            <td>₹ {formatINR(totals.taxable)}</td>
          </tr>
          <TaxRows totals={totals} reverse={false} />
          <tr className="grand">
            <td colSpan={2}>Grand Total</td>
            <td>₹ {formatINR(totals.grandTotal)}</td>
          </tr>
        </tbody>
      </table>
      <div className="inv-words">Inwards: {amountInWords(totals.grandTotal)}</div>
      <div className="bcr-notes">
        <div>GST No.: {company.gstin}</div>
        <div>PAN No.: {company.pan}</div>
        <div>Service Tax Category: Rent a Cab Operator</div>
        <div>
          Note: 1. Please make the payment vide Cheque / DD in favour of "{company.name}"
          <br />
          2. Amount should be paid in full.
          <br />
          3. Incase you need any clarifications, you may please contact Mr.{company.signatory}, Mob. No.: {company.phone2}
        </div>
        <p>
          [GST on Reverse Charges Note - Notification 22/2019 -w.e.f. 1st Oct 2019 Service provided by way of renting of a
          motor vehicle provided to a body corporate is under RCM. Under RCM the service receiver subject to conditions is
          liable to pay GST on input service availed. We have opted CGST @ 2.5%, SGST @ 2.5% & IGST @ 5% on renting of
          motor vehicles with input tax cresit only of input service in the same line of business].
        </p>
      </div>
      <Bank company={company} />
    </>
  );
}

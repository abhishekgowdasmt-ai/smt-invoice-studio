import type { BillingParty, ExtraCharges, Invoice, Totals } from "../types";
import { round0, round2 } from "./money";

export const emptyExtras = (): ExtraCharges => ({
  driverAllowDay: 0,
  driverAllowNight: 0,
  tollParking: 0,
  interstatePermit: 0,
});

export function extrasTotal(extras: ExtraCharges): number {
  return round2(
    (extras.driverAllowDay || 0) +
      (extras.driverAllowNight || 0) +
      (extras.tollParking || 0) +
      (extras.interstatePermit || 0),
  );
}

export function taxableAmount(invoice: Invoice): number {
  return round2(invoice.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0));
}

export function computeTotals(invoice: Invoice, party?: BillingParty): Totals {
  const taxable = taxableAmount(invoice);
  const location = party?.locations.find((l) => l.id === invoice.locationId) ?? party?.locations[0];
  const interstate = Boolean(location && location.stateCode !== "29");
  const extras = extrasTotal(invoice.extras);

  if (invoice.taxMode === "reverse") {
    return {
      taxable,
      cgst: 0,
      sgst: 0,
      igst: 0,
      taxTotal: 0,
      extrasTotal: extras,
      subTotal: taxable,
      grandTotal: round0(taxable + extras),
      interstate,
    };
  }

  let cgst = 0;
  let sgst = 0;
  let igst = 0;
  if (interstate) {
    igst = round2(taxable * 0.05);
  } else {
    cgst = round2(taxable * 0.025);
    sgst = round2(taxable * 0.025);
  }

  const taxTotal = round2(cgst + sgst + igst);
  const subTotal = round2(taxable + taxTotal);
  return {
    taxable,
    cgst,
    sgst,
    igst,
    taxTotal,
    extrasTotal: extras,
    subTotal,
    grandTotal: round0(subTotal + extras),
    interstate,
  };
}

export function nextInvoiceNumber(party: BillingParty): string {
  const n = String(party.nextNumber).padStart(party.pad, "0");
  return `${party.seriesPrefix}${n}`;
}

export function parseSequence(number: string, prefix: string): number | null {
  if (!number.startsWith(prefix)) return null;
  const raw = number.slice(prefix.length).replace(/\D/g, "");
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

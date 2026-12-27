export type TaxMode = "forward" | "reverse";
export type InvoiceStatus = "draft" | "issued" | "paid" | "cancelled";
export type TemplateId = "ttm" | "gi" | "srt" | "billto" | "bcr";

export interface Company {
  name: string;
  address: string;
  pan: string;
  gstin: string;
  state: string;
  stateCode: string;
  sac: string;
  phone1: string;
  phone2: string;
  email: string;
  website: string;
  bankName: string;
  accountName: string;
  accountNo: string;
  ifsc: string;
  branch: string;
  signatory: string;
  designation: string;
}

export interface ClientLocation {
  id: string;
  label: string;
  addressLines: string[];
  gstin: string;
  pan?: string;
  state: string;
  stateCode: string;
}

export interface BillingParty {
  id: string;
  name: string;
  shortName: string;
  locations: ClientLocation[];
  seriesPrefix: string;
  pad: number;
  nextNumber: number;
  template: TemplateId;
  taxMode: TaxMode;
  reverseChargePayee?: string;
  paymentTerms?: string;
  gracePeriod?: string;
  methodOfPayment?: string;
  ndcEnabled: boolean;
  extraCharges: boolean;
  notes?: string;
}

export interface EndClient {
  id: string;
  name: string;
  billingPartyId: string;
  locationId?: string;
  defaultDescription: string;
  streamLabel?: string;
}

export interface LineItem {
  id: string;
  description: string;
  amount: number;
}

export interface ExtraCharges {
  driverAllowDay: number;
  driverAllowNight: number;
  tollParking: number;
  interstatePermit: number;
}

export interface Invoice {
  id: string;
  number: string;
  date: string;
  billingPartyId: string;
  locationId: string;
  endClientId?: string;
  endClientName?: string;
  servicePeriodFrom?: string;
  servicePeriodTo?: string;
  invoiceMonth?: string;
  subject: string;
  items: LineItem[];
  extras: ExtraCharges;
  taxMode: TaxMode;
  status: InvoiceStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NdcCertificate {
  id: string;
  billingPartyId: string;
  date: string;
  invoiceMonth: string;
  paidUptoMonth: string;
  status: InvoiceStatus;
  createdAt: string;
}

export interface AppState {
  company: Company;
  parties: BillingParty[];
  endClients: EndClient[];
  invoices: Invoice[];
  ndcs: NdcCertificate[];
}

export interface Totals {
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  taxTotal: number;
  extrasTotal: number;
  subTotal: number;
  grandTotal: number;
  interstate: boolean;
}

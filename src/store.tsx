import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { endOfMonth, startOfMonth, todayISO } from "./lib/dates";
import { nextInvoiceNumber, parseSequence } from "./lib/invoiceMath";
import { uid } from "./lib/money";
import { exportState, loadState, resetState, saveState } from "./lib/storage";
import type {
  AppState,
  BillingParty,
  Company,
  EndClient,
  Invoice,
  InvoiceStatus,
  NdcCertificate,
} from "./types";

interface StoreValue extends AppState {
  partyById: (id: string) => BillingParty | undefined;
  endClientById: (id: string) => EndClient | undefined;
  invoiceById: (id: string) => Invoice | undefined;
  saveCompany: (company: Company) => void;
  saveParty: (party: BillingParty) => void;
  saveEndClient: (client: EndClient) => void;
  deleteEndClient: (id: string) => void;
  saveInvoice: (invoice: Invoice, consumeNumber?: boolean) => void;
  deleteInvoice: (id: string) => void;
  setInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  duplicateInvoice: (id: string) => Invoice | null;
  createDraft: (billingPartyId: string, endClientId?: string) => Invoice;
  saveNdc: (ndc: NdcCertificate) => void;
  deleteNdc: (id: string) => void;
  backup: () => void;
  restore: (state: AppState) => void;
  reset: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  const update = useCallback((fn: (prev: AppState) => AppState) => {
    setState((prev) => fn(prev));
  }, []);

  const value = useMemo<StoreValue>(() => {
    const partyById = (id: string) => state.parties.find((p) => p.id === id);
    const endClientById = (id: string) => state.endClients.find((c) => c.id === id);
    const invoiceById = (id: string) => state.invoices.find((i) => i.id === id);

    return {
      ...state,
      partyById,
      endClientById,
      invoiceById,
      saveCompany: (company) => update((prev) => ({ ...prev, company })),
      saveParty: (party) =>
        update((prev) => ({
          ...prev,
          parties: prev.parties.some((p) => p.id === party.id)
            ? prev.parties.map((p) => (p.id === party.id ? party : p))
            : [...prev.parties, party],
        })),
      saveEndClient: (client) =>
        update((prev) => ({
          ...prev,
          endClients: prev.endClients.some((c) => c.id === client.id)
            ? prev.endClients.map((c) => (c.id === client.id ? client : c))
            : [...prev.endClients, client],
        })),
      deleteEndClient: (id) =>
        update((prev) => ({ ...prev, endClients: prev.endClients.filter((c) => c.id !== id) })),
      saveInvoice: (invoice, consumeNumber = false) =>
        update((prev) => {
          const exists = prev.invoices.some((i) => i.id === invoice.id);
          const invoices = exists
            ? prev.invoices.map((i) => (i.id === invoice.id ? invoice : i))
            : [invoice, ...prev.invoices];
          let parties = prev.parties;
          if (consumeNumber && !exists) {
            parties = prev.parties.map((party) => {
              if (party.id !== invoice.billingPartyId) return party;
              const seq = parseSequence(invoice.number, party.seriesPrefix);
              if (seq && seq >= party.nextNumber) return { ...party, nextNumber: seq + 1 };
              return party;
            });
          }
          return { ...prev, invoices, parties };
        }),
      deleteInvoice: (id) =>
        update((prev) => ({ ...prev, invoices: prev.invoices.filter((i) => i.id !== id) })),
      setInvoiceStatus: (id, status) =>
        update((prev) => ({
          ...prev,
          invoices: prev.invoices.map((inv) =>
            inv.id === id ? { ...inv, status, updatedAt: new Date().toISOString() } : inv,
          ),
        })),
      duplicateInvoice: (id) => {
        const source = state.invoices.find((i) => i.id === id);
        const party = source ? state.parties.find((p) => p.id === source.billingPartyId) : undefined;
        if (!source || !party) return null;
        const copy: Invoice = {
          ...structuredClone(source),
          id: uid("inv"),
          number: nextInvoiceNumber(party),
          date: todayISO(),
          status: "draft",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        return copy;
      },
      createDraft: (billingPartyId, endClientId) => {
        const party = state.parties.find((p) => p.id === billingPartyId) ?? state.parties[0];
        const client = endClientId ? state.endClients.find((c) => c.id === endClientId) : undefined;
        const locationId = client?.locationId ?? party.locations[0].id;
        return {
          id: uid("inv"),
          number: nextInvoiceNumber(party),
          date: todayISO(),
          billingPartyId: party.id,
          locationId,
          endClientId: client?.id,
          endClientName: client?.name,
          invoiceMonth: todayISO().slice(0, 7),
          servicePeriodFrom: party.template === "ttm" ? startOfMonth(todayISO().slice(0, 7)) : undefined,
          servicePeriodTo: party.template === "ttm" ? endOfMonth(todayISO().slice(0, 7)) : undefined,
          subject: client?.defaultDescription ?? "",
          items: [
            {
              id: uid("line"),
              description: client?.defaultDescription ?? "Cab Hire Charges",
              amount: 0,
            },
          ],
          extras: { driverAllowDay: 0, driverAllowNight: 0, tollParking: 0, interstatePermit: 0 },
          taxMode: party.taxMode,
          status: "draft",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      },
      saveNdc: (ndc) =>
        update((prev) => ({
          ...prev,
          ndcs: prev.ndcs.some((n) => n.id === ndc.id)
            ? prev.ndcs.map((n) => (n.id === ndc.id ? ndc : n))
            : [ndc, ...prev.ndcs],
        })),
      deleteNdc: (id) => update((prev) => ({ ...prev, ndcs: prev.ndcs.filter((n) => n.id !== id) })),
      backup: () => exportState(state),
      restore: (next) => setState(next),
      reset: () => setState(resetState()),
    };
  }, [state, update]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("Store missing");
  return ctx;
}


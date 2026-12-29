import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  TaxInput,
  W2Entry,
  Entry1099,
  Entry1098,
  Entry1099R,
  Entry1099G,
  CharitableContribution,
  OtherEntry,
  EstimatedPayment,
  MortgagePayment,
  Trade,
  Spouse,
  VehicleLoan,
  Dependent,
  AmtAdjustments,
} from '../types/input';
import {
  createDefaultInput,
  createEmptyW2,
  createEmpty1099,
  createEmpty1098,
  createEmpty1099R,
  createEmpty1099G,
  createEmptyCharitable,
  createEmptyOther,
  createEmptyVehicleLoan,
  createEmptyDependent,
  normalizeInput,
} from '../types/input';
import type { FillTaxesResult } from '../computation/fill_taxes';
import type { MarginalRatesResult } from '../computation/marginal_rates';
import { computeAllWithRates } from '../computation/compute';

interface TaxStore {
  input: TaxInput;
  fullResult: FillTaxesResult | null;
  marginalRates: MarginalRatesResult | null;
  isStale: boolean;

  setField: <K extends keyof TaxInput>(key: K, value: TaxInput[K]) => void;
  updateSpouse: (data: Partial<Spouse>) => void;
  updateAmtAdjustments: (data: Partial<AmtAdjustments>) => void;

  // Dependents
  addDependent: () => void;
  updateDependent: (id: string, data: Partial<Dependent>) => void;
  removeDependent: (id: string) => void;

  // Schedule 1-A vehicle loans
  addVehicleLoan: () => void;
  updateVehicleLoan: (index: number, data: Partial<VehicleLoan>) => void;
  removeVehicleLoan: (index: number) => void;

  // W2
  addW2: () => void;
  updateW2: (id: string, data: Partial<W2Entry>) => void;
  removeW2: (id: string) => void;

  // 1099
  add1099: () => void;
  update1099: (id: string, data: Partial<Entry1099>) => void;
  remove1099: (id: string) => void;

  // 1099 trades
  addTrade: (entryId: string) => void;
  updateTrade: (entryId: string, index: number, data: Partial<Trade>) => void;
  removeTrade: (entryId: string, index: number) => void;

  // 1098
  add1098: () => void;
  update1098: (id: string, data: Partial<Entry1098>) => void;
  remove1098: (id: string) => void;
  addMortgagePayment: (entryId: string) => void;
  updateMortgagePayment: (entryId: string, index: number, data: Partial<MortgagePayment>) => void;
  removeMortgagePayment: (entryId: string, index: number) => void;

  // 1099-R (retirement distributions) and 1099-G (unemployment)
  add1099R: () => void;
  update1099R: (id: string, data: Partial<Entry1099R>) => void;
  remove1099R: (id: string) => void;
  add1099G: () => void;
  update1099G: (id: string, data: Partial<Entry1099G>) => void;
  remove1099G: (id: string) => void;

  // Estimated tax
  addEstimatedPayment: (type: 'Federal' | 'State') => void;
  updateEstimatedPayment: (type: 'Federal' | 'State', index: number, data: Partial<EstimatedPayment>) => void;
  removeEstimatedPayment: (type: 'Federal' | 'State', index: number) => void;

  // Last year's NY tax paid this year
  addPriorYearStateTax: () => void;
  updatePriorYearStateTax: (index: number, data: Partial<EstimatedPayment>) => void;
  removePriorYearStateTax: (index: number) => void;

  // Charitable
  addCharitable: () => void;
  updateCharitable: (id: string, data: Partial<CharitableContribution>) => void;
  removeCharitable: (id: string) => void;

  // Other
  addOther: () => void;
  updateOther: (id: string, data: Partial<OtherEntry>) => void;
  removeOther: (id: string) => void;

  // Actions
  compute: () => void;
  importData: (data: TaxInput) => void;
  exportData: () => TaxInput;
  reset: () => void;
}

export const useTaxStore = create<TaxStore>()(
  persist(
    (set, get) => {
      const editInput = (updater: (input: TaxInput) => TaxInput) =>
        set((s) => ({
          input: updater(s.input),
          isStale: s.fullResult !== null ? true : s.isStale,
        }));

      return {
        input: createDefaultInput(),
        fullResult: null,
        marginalRates: null,
        isStale: false,

        // changing the year or filing status makes the previous results invalid; other edits mark them stale
        setField: (key, value) =>
          set((s) => ({
            input: { ...s.input, [key]: value },
            ...(key === 'year' || key === 'filing_status'
              ? { fullResult: null, marginalRates: null, isStale: false }
              : { isStale: s.fullResult !== null ? true : s.isStale }),
          })),
        updateSpouse: (data) =>
          editInput((input) => ({ ...input, spouse: { ...input.spouse, ...data } })),
        updateAmtAdjustments: (data) =>
          editInput((input) => ({ ...input, amt_adjustments: { ...input.amt_adjustments, ...data } })),

        addDependent: () =>
          editInput((input) => ({ ...input, dependents: [...input.dependents, createEmptyDependent()] })),
        updateDependent: (id, data) =>
          editInput((input) => ({
            ...input,
            dependents: input.dependents.map((dep) => (dep.id === id ? { ...dep, ...data } : dep)),
          })),
        removeDependent: (id) =>
          editInput((input) => ({ ...input, dependents: input.dependents.filter((dep) => dep.id !== id) })),

        addVehicleLoan: () =>
          editInput((input) => ({ ...input, vehicle_loans: [...input.vehicle_loans, createEmptyVehicleLoan()] })),
        updateVehicleLoan: (index, data) =>
          editInput((input) => ({
            ...input,
            vehicle_loans: input.vehicle_loans.map((loan, position) => (position === index ? { ...loan, ...data } : loan)),
          })),
        removeVehicleLoan: (index) =>
          editInput((input) => ({
            ...input,
            vehicle_loans: input.vehicle_loans.filter((_, position) => position !== index),
          })),

        addW2: () =>
          editInput((input) => ({ ...input, W2: [...input.W2, createEmptyW2()] })),
        updateW2: (id, data) =>
          editInput((input) => ({
            ...input,
            W2: input.W2.map((w) => (w.id === id ? { ...w, ...data } : w)),
          })),
        removeW2: (id) =>
          editInput((input) => ({ ...input, W2: input.W2.filter((w) => w.id !== id) })),

        add1099: () =>
          editInput((input) => ({ ...input, '1099': [...input['1099'], createEmpty1099()] })),
        update1099: (id, data) =>
          editInput((input) => ({
            ...input,
            '1099': input['1099'].map((e) => (e.id === id ? { ...e, ...data } : e)),
          })),
        remove1099: (id) =>
          editInput((input) => ({ ...input, '1099': input['1099'].filter((e) => e.id !== id) })),

        addTrade: (entryId) =>
          editInput((input) => ({
            ...input,
            '1099': input['1099'].map((e) =>
              e.id === entryId
                ? { ...e, Trades: [...e.Trades, { SalesDescription: '', Shares: '', DateAcquired: '', DateSold: '', WashSaleCode: '', Proceeds: 0, Cost: 0, WashSaleValue: 0, LongShort: 'SHORT' as const, FormCode: 'A' as const }] }
                : e
            ),
          })),
        updateTrade: (entryId, index, data) =>
          editInput((input) => ({
            ...input,
            '1099': input['1099'].map((e) =>
              e.id === entryId
                ? { ...e, Trades: e.Trades.map((t, i) => (i === index ? { ...t, ...data } : t)) }
                : e
            ),
          })),
        removeTrade: (entryId, index) =>
          editInput((input) => ({
            ...input,
            '1099': input['1099'].map((e) =>
              e.id === entryId
                ? { ...e, Trades: e.Trades.filter((_, i) => i !== index) }
                : e
            ),
          })),

        add1098: () =>
          editInput((input) => ({ ...input, '1098': [...input['1098'], createEmpty1098()] })),
        update1098: (id, data) =>
          editInput((input) => ({
            ...input,
            '1098': input['1098'].map((e) => (e.id === id ? { ...e, ...data } : e)),
          })),
        remove1098: (id) =>
          editInput((input) => ({ ...input, '1098': input['1098'].filter((e) => e.id !== id) })),

        addMortgagePayment: (entryId) =>
          editInput((input) => ({
            ...input,
            '1098': input['1098'].map((e) =>
              e.id === entryId
                ? { ...e, Payments: [...e.Payments, { Date: '', InterestAmount: 0, PrincipalAmount: 0 }] }
                : e
            ),
          })),
        updateMortgagePayment: (entryId, index, data) =>
          editInput((input) => ({
            ...input,
            '1098': input['1098'].map((e) =>
              e.id === entryId
                ? { ...e, Payments: e.Payments.map((p, i) => (i === index ? { ...p, ...data } : p)) }
                : e
            ),
          })),
        removeMortgagePayment: (entryId, index) =>
          editInput((input) => ({
            ...input,
            '1098': input['1098'].map((e) =>
              e.id === entryId
                ? { ...e, Payments: e.Payments.filter((_, i) => i !== index) }
                : e
            ),
          })),

        add1099R: () =>
          editInput((input) => ({ ...input, '1099R': [...input['1099R'], createEmpty1099R()] })),
        update1099R: (id, data) =>
          editInput((input) => ({
            ...input,
            '1099R': input['1099R'].map((e) => (e.id === id ? { ...e, ...data } : e)),
          })),
        remove1099R: (id) =>
          editInput((input) => ({ ...input, '1099R': input['1099R'].filter((e) => e.id !== id) })),
        add1099G: () =>
          editInput((input) => ({ ...input, '1099G': [...input['1099G'], createEmpty1099G()] })),
        update1099G: (id, data) =>
          editInput((input) => ({
            ...input,
            '1099G': input['1099G'].map((e) => (e.id === id ? { ...e, ...data } : e)),
          })),
        remove1099G: (id) =>
          editInput((input) => ({ ...input, '1099G': input['1099G'].filter((e) => e.id !== id) })),

        addEstimatedPayment: (type) =>
          editInput((input) => ({
            ...input,
            EstimatedIncomeTax: {
              ...input.EstimatedIncomeTax,
              [type]: [...input.EstimatedIncomeTax[type], { Date: '', Amount: 0 }],
            },
          })),
        updateEstimatedPayment: (type, index, data) =>
          editInput((input) => ({
            ...input,
            EstimatedIncomeTax: {
              ...input.EstimatedIncomeTax,
              [type]: input.EstimatedIncomeTax[type].map((p, i) =>
                i === index ? { ...p, ...data } : p
              ),
            },
          })),
        removeEstimatedPayment: (type, index) =>
          editInput((input) => ({
            ...input,
            EstimatedIncomeTax: {
              ...input.EstimatedIncomeTax,
              [type]: input.EstimatedIncomeTax[type].filter((_, i) => i !== index),
            },
          })),

        addPriorYearStateTax: () =>
          editInput((input) => ({
            ...input,
            PriorYearStateTaxPaid: [...input.PriorYearStateTaxPaid, { Date: '', Amount: 0 }],
          })),
        updatePriorYearStateTax: (index, data) =>
          editInput((input) => ({
            ...input,
            PriorYearStateTaxPaid: input.PriorYearStateTaxPaid.map((p, i) => (i === index ? { ...p, ...data } : p)),
          })),
        removePriorYearStateTax: (index) =>
          editInput((input) => ({
            ...input,
            PriorYearStateTaxPaid: input.PriorYearStateTaxPaid.filter((_, i) => i !== index),
          })),

        addCharitable: () =>
          editInput((input) => ({
            ...input,
            Charitable: [...input.Charitable, createEmptyCharitable()],
          })),
        updateCharitable: (id, data) =>
          editInput((input) => ({
            ...input,
            Charitable: input.Charitable.map((c) => (c.id === id ? { ...c, ...data } : c)),
          })),
        removeCharitable: (id) =>
          editInput((input) => ({
            ...input,
            Charitable: input.Charitable.filter((c) => c.id !== id),
          })),

        addOther: () =>
          editInput((input) => ({
            ...input,
            Other: [...input.Other, createEmptyOther()],
          })),
        updateOther: (id, data) =>
          editInput((input) => ({
            ...input,
            Other: input.Other.map((o) => (o.id === id ? { ...o, ...data } : o)),
          })),
        removeOther: (id) =>
          editInput((input) => ({
            ...input,
            Other: input.Other.filter((o) => o.id !== id),
          })),

        compute: () => {
          try {
            const { result: fullResult, marginalRates } = computeAllWithRates(get().input);
            set({ fullResult, marginalRates, isStale: false });
          } catch (e) {
            console.error('Tax computation error:', e);
            alert('Computation error: ' + (e instanceof Error ? e.message : String(e)));
          }
        },

        importData: (data) => set({ input: normalizeInput(data), fullResult: null, marginalRates: null, isStale: false }),
        exportData: () => get().input,
        reset: () => set({ input: createDefaultInput(), fullResult: null, marginalRates: null, isStale: false }),
      };
    },
    {
      name: 'tax-input-storage',
      version: 6,
      // only the input is persisted; results are recomputed on demand
      partialize: (s) => ({ input: s.input }),
      // v3 added MFJ / 2026 / Schedule 1-A / HSA fields, v4 1099-R / 1099-G,
      // v6 state refund, prior-year state tax, medical, blind: keep the user's data, fill in the new fields
      migrate: (persisted, version) => ({
        input: version >= 2 && persisted && typeof persisted === 'object' && 'input' in persisted
          ? normalizeInput((persisted as { input: Partial<TaxInput> }).input)
          : createDefaultInput(),
      }),
    }
  )
);

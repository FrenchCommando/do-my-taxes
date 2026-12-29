// Matches the input.json schema from taxes1040
import type { FilingStatus, TaxYear } from '../computation/config';

export type W2Owner = 'self' | 'spouse';

export interface W2Entry {
  id: string; // UI-only
  Company: string;
  Company_address: string;
  Company_city: string;
  Company_state: string;
  Company_zip: string;
  FullName: string;
  FirstName: string;
  LastName: string;
  Address: string;
  Address_apt: string;
  Address_city: string;
  Address_state: string;
  Address_zip: string;
  SSN: string;
  Wages: number;
  SocialSecurity_wages: number;
  Medicare_wages: number;
  Federal_tax: number;
  SocialSecurity_tax: number;
  Medicare_tax: number;
  State: string;
  State_tax: number;
  Local_tax: number;
  Locality: string;
  Owner: W2Owner; // MFJ: whose W2 this is (excess social security is figured per person)
}

export interface Trade {
  SalesDescription: string;
  Shares: string | number;
  DateAcquired: string;
  DateSold: string;
  WashSaleCode: string;
  Proceeds: number;
  Cost: number;
  WashSaleValue: number;
  LongShort: 'SHORT' | 'LONG';
  FormCode: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  OrdinaryIncome?: number; // part of the sale taxed as pay and missing from Cost (ESPP discount, Form 3922)
  OrdinaryIncomeOnW2?: boolean; // already in W-2 box 1, so not repeated on 1040 line 1h
}

export interface Entry1099 {
  id: string; // UI-only
  Institution: string;
  Interest: number;
  InterestBondsObligations: number;
  'Ordinary Dividends': number;
  'Qualified Dividends': number;
  'Capital Gain Distributions': number;
  'Foreign Tax Paid': number;
  'Foreign Country': string;
  Trades: Trade[];
  Realized1256: number;
  Unrealized1256: number;
  Contract1256: boolean;
  'Other Income': number;
  'Other Description': string;
}

/** Form 1099-R (retirement distributions / Roth conversions). */
export interface Entry1099R {
  id: string; // UI-only
  Payer: string;
  Owner: W2Owner;
  GrossDistribution: number; // box 1
  TaxableAmount: number; // box 2a
  DistributionCode: string; // box 7 (G direct rollover / in-plan Roth rollover, H Roth account to Roth IRA)
  IRA: boolean; // box 7 IRA/SEP/SIMPLE: lines 4a/4b instead of 5a/5b
  RothConversion: boolean; // conversion from traditional/SEP/SIMPLE IRA to Roth IRA (Form 8606 Part II)
  Federal_tax: number; // box 4
  State_tax: number; // box 14
  Local_tax: number; // box 17
}

/** Form 1099-G (unemployment compensation, state tax refund). */
export interface Entry1099G {
  id: string; // UI-only
  Payer: string;
  Owner: W2Owner;
  Unemployment: number; // box 1
  StateRefund: number; // box 2
  Federal_tax: number; // box 4
  State_tax: number; // box 11
}

export interface MortgagePayment {
  Date: string;
  InterestAmount: number;
  PrincipalAmount: number;
}

export interface Entry1098 {
  id: string; // UI-only
  Recipient: string;
  LoanNumber: string;
  PrincipalBalance: number;
  Payments: MortgagePayment[];
}

export interface EstimatedPayment {
  Date: string;
  Amount: number;
}

export interface EstimatedIncomeTax {
  Federal: EstimatedPayment[];
  State: EstimatedPayment[];
}

export type CharitableType = 'cash' | 'non_cash';

export interface CharitableContribution {
  id: string; // UI-only
  Entity: string;
  Amount: number;
  Type: CharitableType; // 'cash' (Schedule A line 11) or 'non_cash' (Schedule A line 12)
  DonorAdvisedFund: boolean; // 2026 non-itemizer deduction excludes gifts to donor-advised funds
}

export interface Dependent {
  id: string; // UI-only
  first_name: string;
  last_name: string;
  ssn: string;
  relationship: string;
  birth_date: string; // YYYY-MM-DD (under 17 -> Child Tax Credit; otherwise Credit for Other Dependents)
}

export interface AmtAdjustments {
  iso_spread: number; // Form 6251 line 2i
  private_activity_bond_interest: number; // Form 6251 line 2g
  other: number; // Form 6251 line 3
}

export interface VehicleLoan {
  VIN: string;
  Interest: number;
  DeductedOnBusinessSchedule: number;
}

export interface Spouse {
  first_name: string;
  initial: string;
  last_name: string;
  ssn: string;
  occupation: string;
  presidential_election: boolean;
  birth_date: string; // YYYY-MM-DD, for the 65+ deductions
  blind: boolean; // additional standard deduction
}

export interface OtherEntry {
  id: string; // UI-only
  PropertyTax: number;
  CoopStateTaxes: number;
  DaysInNYC: number;
}

export interface PriorYear {
  taxable_income: number;
  schedule_d_net_short_term: number;
  schedule_d_net_long_term: number;
  schedule_d_loss_deduction: number;
  foreign_tax_credit_carryforward?: number;
  ira_basis?: number;
  charitable_carryover?: number;
  // Form 2210: 100% / 110% of last year's tax
  adjusted_gross_income?: number;
  total_tax?: number;
  // how much of a state refund is taxable; itemized_deductions is 0 with the standard deduction
  itemized_deductions?: number;
  standard_deduction?: number;
  salt_paid?: number; // Schedule A line 5d
  salt_deduction?: number; // Schedule A line 5e
}

export type HsaCoverage = 'self' | 'family';

export interface TaxInput {
  year: TaxYear;
  filing_status: FilingStatus;
  spouse: Spouse; // used when filing_status is married_filing_jointly
  birth_date: string; // YYYY-MM-DD, for the 65+ deductions
  blind: boolean; // additional standard deduction
  W2: W2Entry[];
  '1099': Entry1099[];
  '1098': Entry1098[];
  '1099R': Entry1099R[];
  '1099G': Entry1099G[];
  EstimatedIncomeTax: EstimatedIncomeTax;
  PriorYearStateTaxPaid: EstimatedPayment[]; // last year's NY tax paid this year: deductible, not a payment of this year's tax
  medical_expenses: number; // Schedule A line 1, IT-196 line 1
  Charitable: CharitableContribution[];
  Other: OtherEntry[];
  // Personal / form-filling info
  occupation: string;
  phone: string;
  email: string;
  routing_number: string;
  checking: boolean;
  account_number: string;
  // Prior year carryover (optional — only needed if you had capital losses or excess foreign tax credit)
  prior_year: PriorYear | null;
  // HSA
  health_savings_account: boolean;
  health_savings_account_contributions: number;
  health_savings_account_employer_contributions: number;
  health_savings_account_distributions: number;
  health_savings_account_coverage: HsaCoverage;
  // null = all distributions paid qualified medical expenses
  health_savings_account_qualified_medical_expenses: number | null;
  health_savings_account_distribution_exception: boolean; // age 65+, disabled, or death
  health_savings_account_last_month_rule_income: number;
  health_savings_account_funding_distribution_income: number;
  health_savings_account_testing_period_exception: boolean; // death or disability
  // Schedule 1-A (2025-2028)
  qualified_tips: number;
  qualified_tips_business: number;
  qualified_overtime: number;
  qualified_overtime_1099: number;
  vehicle_loans: VehicleLoan[];
  // Dependents, Form 8606 (IRA basis), charitable carryover, Form 6251 AMT adjustments
  dependents: Dependent[];
  charitable_carryover: number;
  ira_nondeductible_contributions: number;
  ira_prior_basis: number;
  ira_year_end_value: number;
  amt_adjustments: AmtAdjustments;
}

export function createEmptySpouse(): Spouse {
  return {
    first_name: '', initial: '', last_name: '', ssn: '', occupation: '',
    presidential_election: false, birth_date: '', blind: false,
  };
}

export function createEmptyDependent(): Dependent {
  return { id: crypto.randomUUID(), first_name: '', last_name: '', ssn: '', relationship: '', birth_date: '' };
}

export function createEmptyAmtAdjustments(): AmtAdjustments {
  return { iso_spread: 0, private_activity_bond_interest: 0, other: 0 };
}

export function createEmptyVehicleLoan(): VehicleLoan {
  return { VIN: '', Interest: 0, DeductedOnBusinessSchedule: 0 };
}

export const DEFAULT_OPTIONAL_INPUT = {
  year: '2025' as TaxYear,
  filing_status: 'single' as FilingStatus,
  birth_date: '',
  blind: false,
  PriorYearStateTaxPaid: [] as EstimatedPayment[],
  medical_expenses: 0,
  health_savings_account_coverage: 'self' as HsaCoverage,
  health_savings_account_qualified_medical_expenses: null,
  health_savings_account_distribution_exception: false,
  health_savings_account_last_month_rule_income: 0,
  health_savings_account_funding_distribution_income: 0,
  health_savings_account_testing_period_exception: false,
  qualified_tips: 0,
  qualified_tips_business: 0,
  qualified_overtime: 0,
  qualified_overtime_1099: 0,
  vehicle_loans: [] as VehicleLoan[],
  '1099R': [] as Entry1099R[],
  '1099G': [] as Entry1099G[],
  dependents: [] as Dependent[],
  charitable_carryover: 0,
  ira_nondeductible_contributions: 0,
  ira_prior_basis: 0,
  ira_year_end_value: 0,
  amt_adjustments: createEmptyAmtAdjustments(),
};

export function createEmptyW2(): W2Entry {
  return {
    id: crypto.randomUUID(),
    Company: '', Company_address: '', Company_city: '', Company_state: '', Company_zip: '',
    FullName: '', FirstName: '', LastName: '',
    Address: '', Address_apt: '', Address_city: '', Address_state: '', Address_zip: '',
    SSN: '',
    Wages: 0, SocialSecurity_wages: 0, Medicare_wages: 0,
    Federal_tax: 0, SocialSecurity_tax: 0, Medicare_tax: 0,
    State: '', State_tax: 0, Local_tax: 0, Locality: '',
    Owner: 'self',
  };
}

export function createEmpty1099(): Entry1099 {
  return {
    id: crypto.randomUUID(),
    Institution: '',
    Interest: 0, InterestBondsObligations: 0,
    'Ordinary Dividends': 0, 'Qualified Dividends': 0,
    'Capital Gain Distributions': 0,
    'Foreign Tax Paid': 0, 'Foreign Country': '',
    Trades: [],
    Realized1256: 0, Unrealized1256: 0, Contract1256: false,
    'Other Income': 0, 'Other Description': '',
  };
}

export function createEmpty1098(): Entry1098 {
  return {
    id: crypto.randomUUID(),
    Recipient: '', LoanNumber: '', PrincipalBalance: 0,
    Payments: [],
  };
}

export function createEmpty1099R(): Entry1099R {
  return {
    id: crypto.randomUUID(),
    Payer: '', Owner: 'self',
    GrossDistribution: 0, TaxableAmount: 0, DistributionCode: '', IRA: false, RothConversion: false,
    Federal_tax: 0, State_tax: 0, Local_tax: 0,
  };
}

export function createEmpty1099G(): Entry1099G {
  return { id: crypto.randomUUID(), Payer: '', Owner: 'self', Unemployment: 0, StateRefund: 0, Federal_tax: 0, State_tax: 0 };
}

export function createEmptyCharitable(): CharitableContribution {
  return { id: crypto.randomUUID(), Entity: '', Amount: 0, Type: 'cash', DonorAdvisedFund: false };
}

export function createEmptyOther(): OtherEntry {
  return { id: crypto.randomUUID(), PropertyTax: 0, CoopStateTaxes: 0, DaysInNYC: 0 };
}

export function createDefaultInput(): TaxInput {
  return {
    ...DEFAULT_OPTIONAL_INPUT,
    spouse: createEmptySpouse(),
    W2: [
      {
        id: crypto.randomUUID(),
        Company: 'Good Company & CO LLC',
        Company_address: '100 100TH AVE 100TH FLOOR',
        Company_city: 'NEW YORK', Company_state: 'NY', Company_zip: '10000',
        FullName: 'Commando French', FirstName: 'French', LastName: 'Commando',
        Address: '111 111TH ST', Address_apt: '11A',
        Address_city: 'BROOKLYN', Address_state: 'NY', Address_zip: '11111',
        SSN: 'XXXXX5555',
        Wages: 999999.99, SocialSecurity_wages: 176100.0, Medicare_wages: 333333.33,
        Federal_tax: 66666.66, SocialSecurity_tax: 9999.0, Medicare_tax: 9999.99,
        State: 'NY', State_tax: 11111.11, Local_tax: 4444.44, Locality: 'NEW YORK',
        Owner: 'self',
      },
    ],
    '1099': [
      {
        id: crypto.randomUUID(),
        Institution: 'Second Bank Capital Management, LLC',
        Interest: 10.09, InterestBondsObligations: 0,
        'Ordinary Dividends': 2000.22, 'Qualified Dividends': 2000.22,
        'Capital Gain Distributions': 0, 'Foreign Tax Paid': 0, 'Foreign Country': '',
        Trades: [], Realized1256: 0, Unrealized1256: 0, Contract1256: false,
        'Other Income': 0, 'Other Description': '',
      },
      {
        id: crypto.randomUUID(),
        Institution: 'Big Bank HOLDINGS, INC.',
        Interest: 13.72, InterestBondsObligations: 1234.56,
        'Ordinary Dividends': 1955.32, 'Qualified Dividends': 168.71,
        'Capital Gain Distributions': 0, 'Foreign Tax Paid': 800.99, 'Foreign Country': 'Various',
        Trades: [
          { SalesDescription: 'Aggregated', Shares: 'Aggregated', DateAcquired: 'Aggregated', DateSold: 'Aggregated', WashSaleCode: 'Aggregated', Proceeds: 120000, Cost: 10000, WashSaleValue: 0, LongShort: 'SHORT', FormCode: 'A' },
          { SalesDescription: 'Aggregated', Shares: 'Aggregated', DateAcquired: 'Aggregated', DateSold: 'Aggregated', WashSaleCode: 'Aggregated', Proceeds: 212000, Cost: 200000, WashSaleValue: 0, LongShort: 'LONG', FormCode: 'D' },
          { SalesDescription: 'SOME ETF', Shares: '500', DateAcquired: '2025/04/15', DateSold: '2025/07/20', WashSaleCode: '', Proceeds: 36000, Cost: 26000, WashSaleValue: 0, LongShort: 'SHORT', FormCode: 'B' },
        ],
        Realized1256: 500.99, Unrealized1256: -88.88, Contract1256: false,
        'Other Income': 0, 'Other Description': '',
      },
      {
        id: crypto.randomUUID(),
        Institution: 'Department of the Treasury',
        Interest: 1050.75, InterestBondsObligations: 0,
        'Ordinary Dividends': 0, 'Qualified Dividends': 0,
        'Capital Gain Distributions': 0, 'Foreign Tax Paid': 0, 'Foreign Country': '',
        Trades: [], Realized1256: 0, Unrealized1256: 0, Contract1256: false,
        'Other Income': 0, 'Other Description': '',
      },
      {
        id: crypto.randomUUID(),
        Institution: 'Medium BANK USA',
        Interest: 2.0, InterestBondsObligations: 0,
        'Ordinary Dividends': 0, 'Qualified Dividends': 0,
        'Capital Gain Distributions': 0, 'Foreign Tax Paid': 0, 'Foreign Country': '',
        Trades: [], Realized1256: 0, Unrealized1256: 0, Contract1256: false,
        'Other Income': 600, 'Other Description': 'CASHPLUS',
      },
      {
        id: crypto.randomUUID(),
        Institution: '',
        Interest: 0, InterestBondsObligations: 0,
        'Ordinary Dividends': 0, 'Qualified Dividends': 0,
        'Capital Gain Distributions': 0, 'Foreign Tax Paid': 0, 'Foreign Country': '',
        Trades: [
          { SalesDescription: 'CRYPTO DOLLAR', Shares: 50000, DateAcquired: '2023/01/01', DateSold: '2025/07/04', WashSaleCode: '', Proceeds: 50000, Cost: 50000, WashSaleValue: 0, LongShort: 'LONG', FormCode: 'F' },
        ],
        Realized1256: 0, Unrealized1256: 0, Contract1256: false,
        'Other Income': 0, 'Other Description': '',
      },
    ],
    '1098': [
      {
        id: crypto.randomUUID(),
        Recipient: 'Big Lender Bank Bank N.A.',
        LoanNumber: '11111111111',
        PrincipalBalance: 1000000,
        Payments: [
          { Date: '2025-09-18', InterestAmount: 2000, PrincipalAmount: 0 },
          { Date: '2025-11-01', InterestAmount: 5000, PrincipalAmount: 800 },
          { Date: '2025-12-01', InterestAmount: 5000, PrincipalAmount: 800 },
        ],
      },
    ],
    EstimatedIncomeTax: {
      Federal: [
        { Date: '2025-01-28', Amount: 5000.00 },
        { Date: '2025-10-09', Amount: 10000.00 },
      ],
      State: [
        { Date: '2025-10-07', Amount: 4000.00 },
      ],
    },
    Charitable: [
      { id: crypto.randomUUID(), Entity: 'Brooklyn Botanic Garden', Amount: 152, Type: 'cash', DonorAdvisedFund: false },
    ],
    Other: [
      { id: crypto.randomUUID(), PropertyTax: 2500, CoopStateTaxes: 10, DaysInNYC: 365 },
    ],
    occupation: 'working', phone: '555-555-5555', email: 'blah@gmail.com',
    prior_year: null,
    routing_number: '021000011', checking: true, account_number: '11112222333',
    health_savings_account: false,
    health_savings_account_contributions: 0,
    health_savings_account_employer_contributions: 0,
    health_savings_account_distributions: 0,
  };
}

/** Fill in fields added after an input was exported / persisted (older JSON files stay importable). */
export function normalizeInput(raw: Partial<TaxInput>): TaxInput {
  const base = createDefaultInput();
  return {
    ...base,
    ...DEFAULT_OPTIONAL_INPUT,
    ...raw,
    spouse: { ...createEmptySpouse(), ...(raw.spouse ?? {}) },
    W2: (raw.W2 ?? []).map(w2 => ({ ...createEmptyW2(), ...w2, id: w2.id ?? crypto.randomUUID() })),
    '1099': (raw['1099'] ?? []).map(entry => ({ ...createEmpty1099(), ...entry, id: entry.id ?? crypto.randomUUID() })),
    '1098': (raw['1098'] ?? []).map(entry => ({ ...createEmpty1098(), ...entry, id: entry.id ?? crypto.randomUUID() })),
    '1099R': (raw['1099R'] ?? []).map(entry => ({ ...createEmpty1099R(), ...entry, id: entry.id ?? crypto.randomUUID() })),
    '1099G': (raw['1099G'] ?? []).map(entry => ({ ...createEmpty1099G(), ...entry, id: entry.id ?? crypto.randomUUID() })),
    Charitable: (raw.Charitable ?? []).map(gift => ({ ...createEmptyCharitable(), ...gift, id: gift.id ?? crypto.randomUUID() })),
    Other: (raw.Other ?? []).map(other => ({ ...createEmptyOther(), ...other, id: other.id ?? crypto.randomUUID() })),
    EstimatedIncomeTax: { Federal: [], State: [], ...(raw.EstimatedIncomeTax ?? {}) },
    vehicle_loans: (raw.vehicle_loans ?? []).map(loan => ({ ...createEmptyVehicleLoan(), ...loan })),
    dependents: Array.isArray(raw.dependents)
      ? raw.dependents.map(dep => ({ ...createEmptyDependent(), ...dep, id: dep.id ?? crypto.randomUUID() }))
      : [],
    amt_adjustments: { ...createEmptyAmtAdjustments(), ...(raw.amt_adjustments ?? {}) },
  };
}

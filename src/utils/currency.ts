import type { CurrencyDisplay, Product, SeasonType, Circuit } from '../types/pms';

export const EUR_TO_XOF_RATE = 655.957;

export interface CurrencyMeta {
  code: Exclude<CurrencyDisplay, 'BOTH'>;
  symbol: string;
  label: string;
  rateFromEur: number;
  decimals: number;
}

export const SUPPORTED_CURRENCIES: CurrencyMeta[] = [
  { code: 'EUR', symbol: '€', label: 'EUR (€) — Euro', rateFromEur: 1, decimals: 2 },
  { code: 'XOF', symbol: 'FCFA', label: 'XOF (FCFA) — Franc CFA UEMOA', rateFromEur: 655.957, decimals: 0 },
  { code: 'XAF', symbol: 'FCFA', label: 'XAF (FCFA) — Franc CFA CEMAC', rateFromEur: 655.957, decimals: 0 },
  { code: 'USD', symbol: '$', label: 'USD ($) — Dollar US', rateFromEur: 1.08, decimals: 2 },
  { code: 'GBP', symbol: '£', label: 'GBP (£) — Livre Sterling', rateFromEur: 0.85, decimals: 2 },
  { code: 'CAD', symbol: 'CA$', label: 'CAD (CA$) — Dollar Canadien', rateFromEur: 1.49, decimals: 2 },
  { code: 'CHF', symbol: 'CHF', label: 'CHF — Franc Suisse', rateFromEur: 0.94, decimals: 2 },
  { code: 'MAD', symbol: 'MAD', label: 'MAD — Dirham Marocain', rateFromEur: 10.85, decimals: 2 },
  { code: 'TND', symbol: 'DT', label: 'TND (DT) — Dinar Tunisien', rateFromEur: 3.38, decimals: 2 },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥) — Yen Japonais', rateFromEur: 163.5, decimals: 0 },
];

export function eurToXof(eur: number): number {
  return Math.round(eur * EUR_TO_XOF_RATE);
}

export function formatMoney(eur: number, display: CurrencyDisplay = 'BOTH'): string {
  if (display === 'BOTH') {
    const xof = eurToXof(eur);
    const eurStr = `${eur.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
    const xofStr = `${xof.toLocaleString('fr-FR')} FCFA`;
    return `${xofStr} / ${eurStr}`;
  }

  const meta = SUPPORTED_CURRENCIES.find((c) => c.code === display) ?? SUPPORTED_CURRENCIES[0];
  const converted = eur * meta.rateFromEur;
  const formatted = converted.toLocaleString('fr-FR', {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  });
  return `${formatted} ${meta.symbol}`;
}

export function calculateProductUnitPriceEur(
  product: Product,
  season: SeasonType,
  segment: 'adult' | 'child' | 'group' | 'resident'
): number {
  const seasonalPrice = product.basePriceEur * (product.seasonMultipliers[season] ?? 1);
  let discountPct = 0;
  if (segment === 'child') discountPct = product.childDiscountPct;
  if (segment === 'group') discountPct = product.groupDiscountPct;
  if (segment === 'resident') discountPct = product.residentDiscountPct;

  const finalPrice = seasonalPrice * (1 - discountPct / 100);
  return Math.round(finalPrice * 100) / 100;
}

export function calculateReservationTotals(params: {
  product: Product;
  season: SeasonType;
  adults: number;
  children: number;
  nights?: number;
  segment: 'adult' | 'child' | 'group' | 'resident';
  promoDiscountPct?: number;
  taxRate: number;
  touristTaxPerNightEur?: number;
  serviceFeePct?: number;
}): {
  subtotalEur: number;
  taxEur: number;
  touristTaxEur: number;
  serviceFeeEur: number;
  totalEur: number;
} {
  const {
    product,
    season,
    adults,
    children,
    nights = 1,
    segment,
    promoDiscountPct = 0,
    taxRate,
    touristTaxPerNightEur = 0,
    serviceFeePct = 0,
  } = params;
  const adultSegment = segment === 'child' ? 'adult' : segment;
  const adultUnit = calculateProductUnitPriceEur(product, season, adultSegment);
  const childUnit = calculateProductUnitPriceEur(product, season, 'child');

  const multiplier = product.category === 'accommodation' ? Math.max(1, nights) : 1;
  const rawSubtotal = (adults * adultUnit + children * childUnit) * multiplier;
  const discountedSubtotal = rawSubtotal * (1 - promoDiscountPct / 100);
  const subtotalEur = Math.round(discountedSubtotal * 100) / 100;
  const taxEur = Math.round(subtotalEur * taxRate * 100) / 100;
  const touristTaxEur =
    product.category === 'accommodation'
      ? Math.round(adults * multiplier * touristTaxPerNightEur * 100) / 100
      : 0;
  const serviceFeeEur = Math.round(subtotalEur * (serviceFeePct / 100) * 100) / 100;
  const totalEur = Math.round((subtotalEur + taxEur + touristTaxEur + serviceFeeEur) * 100) / 100;

  return { subtotalEur, taxEur, touristTaxEur, serviceFeeEur, totalEur };
}

export function calculateCircuitFinancials(circuit: Circuit): {
  totalCostEur: number;
  costPerPersonEur: number;
  sellingPricePerPersonEur: number;
  totalRevenueEur: number;
  grossMarginEur: number;
  marginPct: number;
} {
  const pax = Math.max(1, circuit.participants);
  const totalCostEur = circuit.steps.reduce(
    (sum, step) => sum + step.fixedCostEur + step.costPerPersonEur * pax,
    0
  );
  const costPerPersonEur = Math.round((totalCostEur / pax) * 100) / 100;
  const marginRatio = Math.min(0.85, Math.max(0, circuit.targetMarginPct / 100));
  const sellingPricePerPersonEur =
    marginRatio > 0 ? Math.round((costPerPersonEur / (1 - marginRatio)) * 100) / 100 : costPerPersonEur;
  const totalRevenueEur = Math.round(sellingPricePerPersonEur * pax * 100) / 100;
  const grossMarginEur = Math.round((totalRevenueEur - totalCostEur) * 100) / 100;
  const marginPct = totalRevenueEur > 0 ? Math.round((grossMarginEur / totalRevenueEur) * 1000) / 10 : 0;

  return {
    totalCostEur: Math.round(totalCostEur * 100) / 100,
    costPerPersonEur,
    sellingPricePerPersonEur,
    totalRevenueEur,
    grossMarginEur,
    marginPct,
  };
}

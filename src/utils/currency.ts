import type { CurrencyDisplay, Product, SeasonType, Circuit } from '../types/pms';

export const EUR_TO_XOF_RATE = 655.957;

export function eurToXof(eur: number): number {
  return Math.round(eur * EUR_TO_XOF_RATE);
}

export function formatMoney(eur: number, display: CurrencyDisplay = 'BOTH'): string {
  const xof = eurToXof(eur);
  const eurStr = `${eur.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  const xofStr = `${xof.toLocaleString('fr-FR')} FCFA`;

  if (display === 'EUR') return eurStr;
  if (display === 'XOF') return xofStr;
  return `${xofStr} / ${eurStr}`;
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

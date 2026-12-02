import { describe, expect, it } from 'vitest';
import {
  initialCircuits,
  initialGdsCars,
  initialGdsFlights,
  initialGdsHotels,
  initialMembers,
  initialProducts,
} from '../data/initialData';
import { hashPassword, sanitizeCsvCell, validatePasswordStrength } from '../lib/security';
import {
  calculateCircuitFinancials,
  calculateProductUnitPriceEur,
  calculateReservationTotals,
  eurToXof,
} from '../utils/currency';
import { executeGdsCommand } from '../utils/gdsEngine';

describe('PMS-T Business Calculations', () => {
  it('converts EUR to XOF using official fixed parity', () => {
    expect(eurToXof(100)).toBe(65596);
  });

  it('applies seasonal multiplier and resident discount accurately', () => {
    const ganvie = initialProducts.find((p) => p.code === 'EXC-GAN')!;
    // Base 35 EUR * 1.15 (high season) * (1 - 0.30 resident) = 28.17 EUR
    expect(calculateProductUnitPriceEur(ganvie, 'high', 'resident')).toBe(28.17);
  });

  it('computes reservation subtotal, 18% VAT, and total TTC', () => {
    const prod = initialProducts[0]; // 95 EUR base
    const res = calculateReservationTotals({
      product: prod,
      season: 'mid',
      adults: 2,
      children: 0,
      segment: 'adult',
      promoDiscountPct: 10,
      taxRate: 0.18,
    });
    // 2 * 95 * 0.90 = 171 EUR HT; TVA 18% = 30.78 EUR; TTC = 201.78 EUR
    expect(res.subtotalEur).toBe(171);
    expect(res.taxEur).toBe(30.78);
    expect(res.totalEur).toBe(201.78);
  });

  it('calculates circuit break-even cost and margin accurately', () => {
    const cir = initialCircuits[0]; // 20 pax
    const fin = calculateCircuitFinancials(cir);
    expect(fin.totalCostEur).toBeGreaterThan(0);
    expect(fin.marginPct).toBeCloseTo(24.5, 0);
  });
});

describe('PMS-T GDS Amadeus Engine', () => {
  it('completes full PNR flow: AN -> SS -> NM -> AP -> TKOK -> FXP -> ET -> TTP', () => {
    let pnrs: any[] = [];
    let activeLoc: string | null = null;
    let avail = initialGdsFlights;

    const run = (cmd: string) => {
      const r = executeGdsCommand(cmd, {
        flights: initialGdsFlights,
        hotels: initialGdsHotels,
        cars: initialGdsCars,
        pnrs,
        activePnrLocator: activeLoc,
        lastAvailabilityFlights: avail,
      });
      if (r.updatedPnrs) pnrs = r.updatedPnrs;
      if (r.newActivePnrLocator !== undefined) activeLoc = r.newActivePnrLocator;
      if (r.newLastAvailabilityFlights) avail = r.newLastAvailabilityFlights;
      return r;
    };

    const r1 = run('AN25NOVCOOPAR');
    expect(r1.outputLines[0].type).toBe('success');

    const r2 = run('SS1Y1');
    expect(r2.outputLines[0].type).toBe('success');

    run('NM1DOSSOU/KOFFI MR');
    run('AP +229 97 00 11 22');
    run('TKOK');

    const rFxp = run('FXP');
    expect(rFxp.outputLines.some((l) => l.text.includes('765.00 EUR'))).toBe(true);

    const rEt = run('ET');
    expect(rEt.outputLines[0].text).toContain('RECORD LOCATOR');
    expect(activeLoc).not.toBe('DRAFT');

    const rTtp = run('TTP');
    expect(rTtp.outputLines[0].text).toContain('ETICKET ÉMIS');
    expect(pnrs[0].ticketIssued).toBe(true);
  });
});

describe('OpenTourismPMS Security', () => {
  it('verifies admin salted SHA-256 hash matches without storing plaintext', async () => {
    const admin = initialMembers.find((m) => m.role === 'admin')!;
    const computed = await hashPassword('jeromefoguenne@gmail.com', 'Ronald1984@');
    expect(admin.email).toBe('jeromefoguenne@gmail.com');
    expect(admin.password).toBe(computed);
    expect(admin.password).not.toContain('Ronald');
  });

  it('enforces strong password policy and CSV injection sanitization', () => {
    expect(validatePasswordStrength('weak')).not.toBeNull();
    expect(validatePasswordStrength('Strong123@')).toBeNull();
    expect(sanitizeCsvCell('=CMD()')).toBe(`"'=CMD()"`);
  });
});

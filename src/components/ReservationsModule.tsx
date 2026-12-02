import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarRange,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  Plus,
  QrCode,
  XCircle,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { usePms } from '../store/PmsContext';
import type { Reservation } from '../types/pms';
import { calculateReservationTotals, formatMoney } from '../utils/currency';

export const ReservationsModule: React.FC = () => {
  const {
    state,
    createReservation,
    updateReservationStatus,
    updateReservationDetails,
    resolveReservationClaim,
  } = usePms();

  const [productId, setProductId] = useState(state.products[0]?.id ?? '');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('+229 ');
  const [segment, setSegment] = useState<'adult' | 'child' | 'group' | 'resident'>('adult');
  const [date, setDate] = useState(state.clock.date);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [nights, setNights] = useState(2);
  const [promoCode, setPromoCode] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [voucherModalRef, setVoucherModalRef] = useState<string | null>(null);
  const [invoiceModalRef, setInvoiceModalRef] = useState<string | null>(null);

  // Timeline state (OpenHotelPMS-style drag & drop)
  const [horizon, setHorizon] = useState<7 | 14>(7);
  const [startOffset, setStartOffset] = useState(0);
  const [draggedResId, setDraggedResId] = useState<string | null>(null);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const [editingRes, setEditingRes] = useState<Reservation | null>(null);

  const selectedProduct = state.products.find((p) => p.id === productId) ?? state.products[0];
  const isAccommodation = selectedProduct?.category === 'accommodation';
  const matchedPromo = state.promoCodes.find(
    (p) => p.active && p.code === promoCode.trim().toUpperCase() && adults + children >= p.minParticipants
  );

  const totals = selectedProduct
    ? calculateReservationTotals({
        product: selectedProduct,
        season: state.clock.season,
        adults,
        children,
        nights: isAccommodation ? nights : 1,
        segment,
        promoDiscountPct: matchedPromo?.discountPct ?? 0,
        taxRate: state.organization.taxRate,
        touristTaxPerNightEur: state.organization.billing.touristTaxPerNightEur,
        serviceFeePct: state.organization.billing.serviceFeePct,
      })
    : { subtotalEur: 0, taxEur: 0, touristTaxEur: 0, serviceFeeEur: 0, totalEur: 0 };

  const remainingSeats = selectedProduct ? selectedProduct.capacity - selectedProduct.bookedCount : 0;
  const willWaitlist = adults + children > remainingSeats;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !clientName.trim()) return;
    createReservation({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim() || 'client@example.com',
      clientPhone: clientPhone.trim(),
      clientSegment: segment,
      date,
      timeSlot,
      adults,
      children,
      nights: isAccommodation ? nights : undefined,
      promoCode: matchedPromo?.code,
      specialRequests: specialRequests.trim() || undefined,
      claimStatus: 'none',
      subtotalEur: totals.subtotalEur,
      taxEur: totals.taxEur,
      touristTaxEur: totals.touristTaxEur,
      serviceFeeEur: totals.serviceFeeEur,
      totalEur: totals.totalEur,
    });
    setClientName('');
    setClientEmail('');
    setSpecialRequests('');
  };

  const voucherRes = state.reservations.find((r) => r.reference === voucherModalRef);
  const invoiceRes = state.reservations.find((r) => r.reference === invoiceModalRef);

  const timelineDays = useMemo(() => {
    const base = new Date(state.clock.date + 'T12:00:00');
    return Array.from({ length: horizon }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + startOffset + i);
      return {
        iso: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: '2-digit' }),
        isToday: d.toISOString().slice(0, 10) === state.clock.date,
      };
    });
  }, [state.clock.date, horizon, startOffset]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">2. Réservations, Timeline & Relation Client</h1>
        <p className="text-sm text-slate-500">
          Glissez-déposez vos réservations sur le tableau des dates, cliquez sur un créneau pour réserver ou sur un bloc pour modifier son horaire.
        </p>
      </div>

      {/* Interactive Drag-and-Drop Timeline Table (OpenHotelPMS style) */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <CalendarRange className="h-4 w-4 text-[#0891B2]" /> Timeline Planning — Ligne du temps
            </h2>
            <p className="text-[11px] text-slate-500">
              Le taux de remplissage s’ajuste automatiquement selon les réservations placées. Glissez-déposez un bloc pour changer sa date ou activité.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setStartOffset((o) => o - 3)}
                className="rounded p-1 hover:bg-white"
                title="Jours précédents"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setStartOffset(0)}
                className="px-2 py-1 font-semibold text-[#0891B2] hover:bg-white rounded"
              >
                Aujourd’hui
              </button>
              <button
                type="button"
                onClick={() => setStartOffset((o) => o + 3)}
                className="rounded p-1 hover:bg-white"
                title="Jours suivants"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 font-semibold">
              {([7, 14] as const).map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHorizon(h)}
                  className={`rounded px-2.5 py-1 ${horizon === h ? 'bg-white text-[#0891B2] shadow-xs' : 'text-slate-600'}`}
                >
                  {h} jours
                </button>
              ))}
            </div>
          </div>
        </div>

        {state.products.filter((p) => p.active).length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            Aucune activité configurée. Ajoutez vos produits dans le module 1 (Paramétrage & Catalogue).
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs min-w-[820px] border-collapse">
              <thead className="border-b border-slate-200 text-slate-500 uppercase bg-slate-50">
                <tr>
                  <th className="py-2.5 px-3 w-52 sticky left-0 bg-slate-50 z-10">Activité & Remplissage</th>
                  {timelineDays.map((d) => (
                    <th
                      key={d.iso}
                      className={`py-2.5 px-2 text-center font-mono text-[11px] border-l border-slate-200 min-w-[96px] ${
                        d.isToday ? 'bg-cyan-50 text-[#0891B2] font-bold' : ''
                      }`}
                    >
                      {d.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {state.products
                  .filter((p) => p.active)
                  .map((prod) => {
                    const activePax = state.reservations
                      .filter(
                        (r) =>
                          r.productId === prod.id &&
                          r.status !== 'cancelled' &&
                          r.status !== 'refunded' &&
                          r.status !== 'waitlist'
                      )
                      .reduce((sum, r) => sum + r.adults + r.children, 0);
                    const pct = Math.min(100, Math.round((activePax / Math.max(1, prod.capacity)) * 100));
                    const fillColor =
                      pct >= 95
                        ? 'bg-rose-600 text-white'
                        : pct >= 70
                          ? 'bg-amber-500 text-white'
                          : 'bg-emerald-600 text-white';

                    return (
                      <tr key={prod.id} className="hover:bg-slate-50/40">
                        <td className="py-2.5 px-3 align-top sticky left-0 bg-white z-10 border-r border-slate-100">
                          <div className="font-bold text-slate-900 truncate max-w-[190px]">{prod.name}</div>
                          <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono text-[10px] text-[#0891B2]">{prod.code}</span>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${fillColor}`}>
                              {pct}% ({activePax}/{prod.capacity}) ·{' '}
                              {pct >= 95 ? 'Complet' : pct >= 70 ? 'Bientôt plein' : 'Dispo'}
                            </span>
                          </div>
                        </td>

                        {timelineDays.map((d) => {
                          const cellKey = `${prod.id}|${d.iso}`;
                          const dayBookings = state.reservations.filter(
                            (r) => r.productId === prod.id && r.date === d.iso && r.status !== 'cancelled'
                          );
                          const dayPax = dayBookings
                            .filter((b) => b.status !== 'waitlist' && b.status !== 'refunded')
                            .reduce((s, b) => s + b.adults + b.children, 0);
                          const dayPct = Math.round((dayPax / Math.max(1, prod.capacity)) * 100);
                          const cellBg =
                            dragOverKey === cellKey
                              ? 'bg-cyan-100 ring-2 ring-inset ring-[#0891B2]'
                              : dayPct >= 95
                                ? 'bg-rose-50/60'
                                : dayPct >= 70
                                  ? 'bg-amber-50/60'
                                  : '';

                          return (
                            <td
                              key={d.iso}
                              onDragOver={(e) => {
                                e.preventDefault();
                                setDragOverKey(cellKey);
                              }}
                              onDragLeave={() => setDragOverKey(null)}
                              onDrop={(e) => {
                                e.preventDefault();
                                setDragOverKey(null);
                                if (draggedResId) {
                                  updateReservationDetails(draggedResId, { productId: prod.id, date: d.iso });
                                  setDraggedResId(null);
                                }
                              }}
                              onClick={() => {
                                setProductId(prod.id);
                                setDate(d.iso);
                              }}
                              title={`Cliquer pour réserver le ${d.label} ou déposer une réservation`}
                              className={`py-2 px-1.5 align-top border-l border-slate-200 cursor-pointer transition hover:bg-cyan-50/40 ${cellBg}`}
                            >
                              {dayBookings.length === 0 ? (
                                <div className="h-10 flex items-center justify-center text-[10px] text-slate-300 hover:text-[#0891B2] font-semibold">
                                  +
                                </div>
                              ) : (
                                <div className="space-y-1">
                                  {dayBookings.map((b) => (
                                    <div
                                      key={b.id}
                                      draggable
                                      onDragStart={(e) => {
                                        e.stopPropagation();
                                        setDraggedResId(b.id);
                                      }}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingRes(b);
                                      }}
                                      title="Glisser pour déplacer · Cliquer pour modifier le créneau/détails"
                                      className={`rounded-md px-1.5 py-1 text-[10px] font-semibold truncate cursor-grab active:cursor-grabbing shadow-2xs ${
                                        b.status === 'waitlist'
                                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                          : b.status === 'paid'
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-[#0891B2] text-white'
                                      }`}
                                    >
                                      {b.timeSlot} · {b.clientName.split(' ')[0]} ({b.adults + b.children})
                                    </div>
                                  ))}
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* New Booking Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4 h-fit"
        >
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#0891B2]" /> Nouvelle réservation / Devis
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Produit touristique</label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              {state.products
                .filter((p) => p.active)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.name} ({p.capacity - p.bookedCount} pl. dispo)
                  </option>
                ))}
            </select>
          </div>

          {willWaitlist && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Capacité insuffisante ({remainingSeats} places restantes). Ce dossier sera placé en{' '}
                <strong>Liste d’attente</strong>.
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nom du client / groupe</label>
              <input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ex: Mme Kouassi"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Segment tarifaire</label>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value as typeof segment)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="adult">Adulte Standard</option>
                <option value="resident">Résident (-{selectedProduct?.residentDiscountPct ?? 25}%)</option>
                <option value="group">Groupe (-{selectedProduct?.groupDiscountPct ?? 15}%)</option>
                <option value="child">Enfant / Scolaire</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="client@email.com"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Téléphone</label>
              <input
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Adultes</label>
              <input
                type="number"
                min={0}
                value={adults}
                onChange={(e) => setAdults(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Enfants</label>
              <input
                type="number"
                min={0}
                value={children}
                onChange={(e) => setChildren(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm"
              />
            </div>
            {isAccommodation && (
              <div className="col-span-4">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nombre de nuits (Hébergement)</label>
                <input
                  type="number"
                  min={1}
                  value={nights}
                  onChange={(e) => setNights(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Créneau horaire</label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {state.reservationSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Code promo</label>
              <input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Ex: GROUPE15"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono uppercase"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Demandes spéciales</label>
            <input
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="Guide anglophone, régime alimentaire, PMR..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5 text-xs space-y-1 border border-slate-200">
            <div className="flex justify-between text-slate-600">
              <span>Sous-total HT :</span>
              <span className="font-semibold">{formatMoney(totals.subtotalEur, state.currencyDisplay)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>TVA ({Math.round(state.organization.taxRate * 100)}%) :</span>
              <span>{formatMoney(totals.taxEur, state.currencyDisplay)}</span>
            </div>
            {totals.touristTaxEur > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Taxe de séjour ({nights} nuit(s)) :</span>
                <span>{formatMoney(totals.touristTaxEur, state.currencyDisplay)}</span>
              </div>
            )}
            {totals.serviceFeeEur > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Frais de service ({state.organization.billing.serviceFeePct}%) :</span>
                <span>{formatMoney(totals.serviceFeeEur, state.currencyDisplay)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold text-[#0891B2] pt-1 border-t border-slate-200">
              <span>Total TTC :</span>
              <span>{formatMoney(totals.totalEur, state.currencyDisplay)}</span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#0891B2] py-2.5 text-sm font-semibold text-white hover:bg-[#0e7490]"
          >
            {willWaitlist ? 'Enregistrer en Liste d’attente' : 'Créer la réservation'}
          </button>
        </form>

        {/* Reservations List */}
        <div className="xl:col-span-7 space-y-3">
          {state.reservations.map((r) => (
            <div key={r.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-[#0891B2]">{r.reference}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        r.status === 'paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : r.status === 'confirmed'
                            ? 'bg-teal-100 text-teal-800'
                            : r.status === 'waitlist'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {r.status}
                    </span>
                    {r.isAnglophone && (
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                        EN Client
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 font-bold text-slate-900">{r.clientName}</h3>
                  <div className="text-xs text-slate-500">
                    {r.productName} · {r.date} à {r.timeSlot} · {r.adults} ad. + {r.children} enf. ({r.clientSegment})
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-extrabold text-slate-900">
                    {formatMoney(r.totalEur, state.currencyDisplay)}
                  </div>
                  {r.voucherCode && <div className="font-mono text-[11px] text-emerald-700">{r.voucherCode}</div>}
                </div>
              </div>

              {r.specialRequests && (
                <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  <strong>Note client :</strong> {r.specialRequests}
                </div>
              )}

              {r.claimStatus === 'open' && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  <span>
                    <strong>Réclamation ouverte :</strong> {r.claimNote}
                  </span>
                  <button
                    onClick={() => resolveReservationClaim(r.id)}
                    className="rounded-lg bg-amber-600 px-2.5 py-1 font-semibold text-white hover:bg-amber-700"
                  >
                    Résoudre
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
                {r.status !== 'paid' && r.status !== 'cancelled' && r.status !== 'refunded' && (
                  <button
                    onClick={() => updateReservationStatus(r.id, 'paid')}
                    className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CreditCard className="h-3.5 w-3.5" /> Encaisser & Émettre Voucher
                  </button>
                )}
                {r.voucherCode && (
                  <button
                    onClick={() => setVoucherModalRef(r.reference)}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <QrCode className="h-3.5 w-3.5" /> Voir Voucher
                  </button>
                )}
                <button
                  onClick={() => setInvoiceModalRef(r.reference)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <FileText className="h-3.5 w-3.5" /> Facture {r.invoiceNumber ?? 'Proforma'}
                </button>
                {r.status === 'paid' && (
                  <button
                    onClick={() => updateReservationStatus(r.id, 'refunded')}
                    className="flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Rembourser
                  </button>
                )}
                {r.status === 'waitlist' && (
                  <button
                    onClick={() => updateReservationStatus(r.id, 'confirmed')}
                    className="flex items-center gap-1 rounded-lg border border-teal-200 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Confirmer place
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Electronic Voucher Modal */}
      {voucherRes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 font-bold text-[#0891B2]">
                <FileText className="h-5 w-5" /> Voucher Électronique
              </div>
              <button
                onClick={() => setVoucherModalRef(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Fermer
              </button>
            </div>
            <div className="flex justify-between items-center">
              <div className="space-y-1 text-sm">
                <div className="font-mono text-xs font-bold text-slate-400">{voucherRes.voucherCode}</div>
                <div className="font-bold text-slate-900">{voucherRes.clientName}</div>
                <div className="text-xs text-slate-600">{voucherRes.productName}</div>
                <div className="text-xs text-slate-600">
                  {voucherRes.date} · {voucherRes.timeSlot} · {voucherRes.adults + voucherRes.children} pax
                </div>
                <div className="text-xs font-bold text-emerald-700 pt-1">
                  Payé : {formatMoney(voucherRes.totalEur, state.currencyDisplay)}
                </div>
              </div>
              <QRCodeSVG value={`${voucherRes.reference}|${voucherRes.voucherCode}`} size={92} />
            </div>
            <button
              onClick={() => window.print()}
              className="w-full rounded-xl bg-[#0891B2] py-2 text-xs font-semibold text-white"
            >
              Imprimer / Sauvegarder PDF
            </button>
          </div>
        </div>
      )}
      {/* Modular Invoice Modal */}
      {invoiceRes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="text-base font-extrabold text-[#0891B2]">{state.organization.billing.legalName}</div>
                <div className="text-[11px] text-slate-500">
                  {state.organization.billing.address} · {state.organization.billing.taxId}
                </div>
              </div>
              <button
                onClick={() => setInvoiceModalRef(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Fermer
              </button>
            </div>
            <div className="flex justify-between text-xs">
              <div>
                <div className="font-bold text-slate-900">Client : {invoiceRes.clientName}</div>
                <div className="text-slate-500">{invoiceRes.clientEmail} · {invoiceRes.clientPhone}</div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold text-[#0891B2]">
                  {invoiceRes.invoiceNumber ?? `PROFORMA-${invoiceRes.reference}`}
                </div>
                <div className="text-slate-500">Date : {invoiceRes.createdAt}</div>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 text-xs space-y-1.5">
              <div className="font-semibold text-slate-900">
                {invoiceRes.productName} ({invoiceRes.adults} ad. + {invoiceRes.children} enf.
                {invoiceRes.nights ? `, ${invoiceRes.nights} nuit(s)` : ''})
              </div>
              <div className="flex justify-between text-slate-600 pt-2 border-t border-slate-100">
                <span>Montant HT :</span>
                <span>{formatMoney(invoiceRes.subtotalEur, state.currencyDisplay)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>TVA ({Math.round(state.organization.taxRate * 100)}%) :</span>
                <span>{formatMoney(invoiceRes.taxEur, state.currencyDisplay)}</span>
              </div>
              {(invoiceRes.touristTaxEur ?? 0) > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Taxe de séjour :</span>
                  <span>{formatMoney(invoiceRes.touristTaxEur ?? 0, state.currencyDisplay)}</span>
                </div>
              )}
              {(invoiceRes.serviceFeeEur ?? 0) > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Frais de service :</span>
                  <span>{formatMoney(invoiceRes.serviceFeeEur ?? 0, state.currencyDisplay)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-extrabold text-[#0891B2] pt-1.5 border-t border-slate-200">
                <span>Total TTC :</span>
                <span>{formatMoney(invoiceRes.totalEur, state.currencyDisplay)}</span>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 italic">{state.organization.billing.footerNote}</div>
            <button
              onClick={() => window.print()}
              className="w-full rounded-xl bg-[#0891B2] py-2 text-xs font-semibold text-white"
            >
              Imprimer / Exporter Facture PDF
            </button>
          </div>
        </div>
      )}
      {/* Edit Reservation Modal (click on timeline block) */}
      {editingRes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="font-mono text-xs font-bold text-[#0891B2]">{editingRes.reference}</div>
                <div className="font-bold text-slate-900">{editingRes.clientName}</div>
              </div>
              <button onClick={() => setEditingRes(null)} className="text-xs font-semibold text-slate-500">
                Fermer
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Activité</label>
                <select
                  value={editingRes.productId}
                  onChange={(e) => setEditingRes({ ...editingRes, productId: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                >
                  {state.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Date</label>
                  <input
                    type="date"
                    value={editingRes.date}
                    onChange={(e) => setEditingRes({ ...editingRes, date: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Créneau / Moment</label>
                  <select
                    value={editingRes.timeSlot}
                    onChange={(e) => setEditingRes({ ...editingRes, timeSlot: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  >
                    {state.reservationSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Adultes</label>
                  <input
                    type="number"
                    min={0}
                    value={editingRes.adults}
                    onChange={(e) => setEditingRes({ ...editingRes, adults: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Enfants</label>
                  <input
                    type="number"
                    min={0}
                    value={editingRes.children}
                    onChange={(e) => setEditingRes({ ...editingRes, children: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  updateReservationDetails(editingRes.id, {
                    productId: editingRes.productId,
                    date: editingRes.date,
                    timeSlot: editingRes.timeSlot,
                    adults: editingRes.adults,
                    children: editingRes.children,
                  });
                  setEditingRes(null);
                }}
                className="flex-1 rounded-xl bg-[#0891B2] py-2.5 text-xs font-bold text-white hover:bg-[#0e7490]"
              >
                Enregistrer les modifications
              </button>
              <button
                onClick={() => setEditingRes(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

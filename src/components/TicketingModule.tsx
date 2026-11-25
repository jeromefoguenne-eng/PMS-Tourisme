import React, { useState } from 'react';
import { CheckCircle2, Lock, QrCode, Ticket, Unlock } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { usePms } from '../store/PmsContext';
import type { TicketSale } from '../types/pms';
import { formatMoney } from '../utils/currency';

export const TicketingModule: React.FC = () => {
  const { state, sellTicket, toggleTicketCheckIn, closeCashRegister, reopenCashRegister } = usePms();

  const [eventName, setEventName] = useState(state.products[5]?.name ?? 'Pass Culturel Cotonou');
  const [category, setCategory] = useState<TicketSale['category']>('standard');
  const [holderName, setHolderName] = useState('');
  const [quantity, setQuantity] = useState(2);
  const [channel, setChannel] = useState<'desk' | 'online'>('desk');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'mobile_money'>('mobile_money');

  const unitPriceEur =
    category === 'free'
      ? 0
      : category === 'school_group'
        ? 18
        : category === 'vip'
          ? 55
          : category === 'pass'
            ? 45
            : 28;

  const totalEur = unitPriceEur * quantity;

  const handleSell = (e: React.FormEvent) => {
    e.preventDefault();
    if (state.cashRegister.status === 'closed') {
      alert('La caisse est clôturée. Veuillez ouvrir une nouvelle session de caisse.');
      return;
    }
    sellTicket({
      eventName,
      category,
      holderName: holderName.trim() || 'Visiteur Guichet',
      quantity,
      unitPriceEur,
      totalEur,
      channel,
      paymentMethod,
    });
    setHolderName('');
  };

  const cr = state.cashRegister;
  const totalCollectedEur = cr.cashCollectedEur + cr.cardCollectedEur + cr.mobileMoneyCollectedEur - cr.refundsEur;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">5. Billetterie, Contrôle d’Accès & Caisse</h1>
        <p className="text-sm text-slate-500">
          Vente guichet et en ligne, génération de QR codes, pass, gratuités et rapprochement de caisse.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: POS Ticket Sale + Cash Register */}
        <div className="xl:col-span-5 space-y-5">
          <form
            onSubmit={handleSell}
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3"
          >
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Ticket className="h-4 w-4 text-[#0F4C5C]" /> Émettre un billet
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Événement / Site</label>
              <select
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {state.products.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Catégorie</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TicketSale['category'])}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="standard">Standard (28 €)</option>
                  <option value="vip">VIP Coupe-file (55 €)</option>
                  <option value="pass">Pass Multi-sites (45 €)</option>
                  <option value="school_group">Groupe scolaire (18 €)</option>
                  <option value="free">Gratuité / Presse (0 €)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Quantité</label>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Porteur / Groupe</label>
                <input
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder="Nom du visiteur"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Règlement</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="mobile_money">Mobile Money (MTN/Moov)</option>
                  <option value="cash">Espèces</option>
                  <option value="card">Carte bancaire</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-sm font-bold text-[#0F4C5C]">
              <span>Total à encaisser :</span>
              <span>{formatMoney(totalEur, state.currencyDisplay)}</span>
            </div>

            <button
              type="submit"
              disabled={cr.status === 'closed'}
              className="w-full rounded-xl bg-[#0F4C5C] py-2.5 text-xs font-semibold text-white hover:bg-[#0b3a47] disabled:opacity-40"
            >
              Encaisser & Générer Billet QR
            </button>
          </form>

          {/* Cash Register Panel */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                {cr.status === 'open' ? (
                  <Unlock className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Lock className="h-4 w-4 text-rose-600" />
                )}
                Session de Caisse ({cr.status === 'open' ? 'Ouverte' : 'Clôturée'})
              </h3>
              <span className="font-mono text-xs text-slate-400">{cr.id}</span>
            </div>
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Fond de caisse initial :</span>
                <span className="font-semibold">{formatMoney(cr.openingFloatEur, state.currencyDisplay)}</span>
              </div>
              <div className="flex justify-between">
                <span>Espèces encaissées :</span>
                <span>{formatMoney(cr.cashCollectedEur, state.currencyDisplay)}</span>
              </div>
              <div className="flex justify-between">
                <span>Carte bancaire :</span>
                <span>{formatMoney(cr.cardCollectedEur, state.currencyDisplay)}</span>
              </div>
              <div className="flex justify-between">
                <span>Mobile Money :</span>
                <span>{formatMoney(cr.mobileMoneyCollectedEur, state.currencyDisplay)}</span>
              </div>
              <div className="flex justify-between text-rose-600">
                <span>Remboursements / Écarts :</span>
                <span>-{formatMoney(cr.refundsEur, state.currencyDisplay)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-sm font-bold text-slate-900">
                <span>Solde net recettes :</span>
                <span>{formatMoney(totalCollectedEur, state.currencyDisplay)}</span>
              </div>
            </div>
            {cr.status === 'open' ? (
              <button
                onClick={closeCashRegister}
                className="w-full rounded-xl border border-amber-500 bg-amber-50 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100"
              >
                Clôturer la caisse & Rapprocher
              </button>
            ) : (
              <button
                onClick={reopenCashRegister}
                className="w-full rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Ouvrir une nouvelle session de caisse
              </button>
            )}
          </div>
        </div>

        {/* Right: Issued Tickets with QR Codes */}
        <div className="xl:col-span-7 space-y-3">
          {state.tickets.map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-2">
                  <QRCodeSVG value={`${t.ticketNumber}|${t.holderName}|${t.quantity}`} size={64} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0F4C5C]">{t.ticketNumber}</span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                      {t.category}
                    </span>
                    <span className="text-[11px] text-slate-400">{t.paymentMethod}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mt-0.5">{t.eventName}</h4>
                  <div className="text-xs text-slate-500">
                    {t.holderName} · {t.quantity} billet(s) · {formatMoney(t.totalEur, state.currencyDisplay)}
                  </div>
                </div>
              </div>

              <button
                onClick={() => toggleTicketCheckIn(t.id)}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  t.checkedIn
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t.checkedIn ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Contrôlé / Entré
                  </>
                ) : (
                  <>
                    <QrCode className="h-4 w-4" /> Contrôler l’accès
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

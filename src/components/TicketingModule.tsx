import React, { useState } from 'react';
import { CheckCircle2, Lock, Printer, QrCode, Ticket, Unlock, Users } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { usePms } from '../store/PmsContext';
import type { TicketSale } from '../types/pms';
import { formatMoney, getCurrencySymbol } from '../utils/currency';

export const TicketingModule: React.FC = () => {
  const { state, sellTicket, toggleTicketCheckIn, closeCashRegister, reopenCashRegister } = usePms();

  const [eventName, setEventName] = useState(state.products[0]?.name ?? 'Billet d’entrée');
  const [category, setCategory] = useState<string>(state.ticketCategories[0]?.id ?? 'standard');
  const [selectedCrmId, setSelectedCrmId] = useState<string>('');
  const [holderName, setHolderName] = useState('');
  const [quantity, setQuantity] = useState(2);
  const [channel] = useState<'desk' | 'online'>('desk');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'mobile_money'>('mobile_money');
  const [printTicket, setPrintTicket] = useState<TicketSale | null>(null);

  const selectedCat = state.ticketCategories.find((c) => c.id === category) ?? state.ticketCategories[0];
  const unitPriceEur = selectedCat?.priceEur ?? 25;
  const totalEur = unitPriceEur * quantity;
  const clients = state.clients ?? [];

  const handleSelectCrmClient = (crmId: string) => {
    setSelectedCrmId(crmId);
    const cli = clients.find((c) => c.id === crmId);
    if (cli) setHolderName(cli.name);
  };

  const handleSell = (e: React.FormEvent) => {
    e.preventDefault();
    if (state.cashRegister.status === 'closed') {
      alert('La caisse est clôturée. Veuillez ouvrir une nouvelle session de caisse.');
      return;
    }
    const created = sellTicket({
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
    setSelectedCrmId('');
    setPrintTicket(created);
  };

  const cr = state.cashRegister;
  const totalCollectedEur = cr.cashCollectedEur + cr.cardCollectedEur + cr.mobileMoneyCollectedEur - cr.refundsEur;

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="text-2xl font-bold text-slate-900">5. Billetterie, Contrôle d’Accès QR & Caisse</h1>
        <p className="text-sm text-slate-500">
          Porteur manuel ou lié au CRM Clients, billets imprimables avec QR code de contrôle de paiement et gestion de caisse.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 no-print">
        {/* Left: POS Ticket Sale + Cash Register */}
        <div className="xl:col-span-5 space-y-5">
          <form
            onSubmit={handleSell}
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3"
          >
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Ticket className="h-4 w-4 text-[#0891B2]" /> Émettre un billet
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Activité / Événement</label>
              {state.products.length > 0 ? (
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
              ) : (
                <input
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  placeholder="Nom de l'activité"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Catégorie</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  {state.ticketCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label} ({c.priceEur} {getCurrencySymbol(state.currencyDisplay)})
                    </option>
                  ))}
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

            {/* CRM Auto-Lookup or Manual Holder */}
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-200 space-y-2">
              <div className="text-[11px] font-bold text-[#0891B2] flex items-center gap-1">
                <Users className="h-3.5 w-3.5" /> Retrouver un client du CRM ou saisir manuellement :
              </div>
              {clients.length > 0 && (
                <select
                  value={selectedCrmId}
                  onChange={(e) => handleSelectCrmClient(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="">-- Sélectionner depuis le CRM ({clients.length}) --</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.email})
                    </option>
                  ))}
                </select>
              )}
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder="Nom du porteur"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  required
                />
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="mobile_money">Mobile Money</option>
                  <option value="cash">Espèces</option>
                  <option value="card">Carte bancaire</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-sm font-bold text-[#0891B2]">
              <span>Total à encaisser :</span>
              <span>{formatMoney(totalEur, state.currencyDisplay)}</span>
            </div>

            <button
              type="submit"
              disabled={cr.status === 'closed'}
              className="w-full rounded-xl bg-[#0891B2] py-2.5 text-xs font-semibold text-white hover:bg-[#0e7490] disabled:opacity-40"
            >
              Encaisser & Générer Billet QR Imprimable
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

        {/* Right: Issued Tickets with QR Codes & Print */}
        <div className="xl:col-span-7 space-y-3">
          {state.tickets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-400">
              Aucun billet émis pour le moment. Utilisez le guichet à gauche pour générer un billet avec QR code.
            </div>
          ) : (
            state.tickets.map((t) => (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs"
              >
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setPrintTicket(t)}
                    title="Cliquer pour agrandir le QR Code et imprimer"
                    className="rounded-xl border border-slate-100 bg-slate-50 p-2 hover:border-[#0891B2]"
                  >
                    <QRCodeSVG value={`PAYE|${t.ticketNumber}|${t.holderName}|${t.quantity}|${t.totalEur}`} size={64} />
                  </button>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-[#0891B2]">{t.ticketNumber}</span>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        PAYÉ ({t.paymentMethod})
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm mt-0.5">{t.eventName}</h4>
                    <div className="text-xs text-slate-500">
                      {t.holderName} · {t.quantity} billet(s) · {formatMoney(t.totalEur, state.currencyDisplay)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPrintTicket(t)}
                    className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Printer className="h-3.5 w-3.5" /> Billet / QR
                  </button>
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
                        <CheckCircle2 className="h-4 w-4" /> Entré / Contrôlé
                      </>
                    ) : (
                      <>
                        <QrCode className="h-4 w-4" /> Contrôler l’accès
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Printable Ticket Modal with QR Code */}
      {printTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4 border-2 border-[#0891B2]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="text-sm font-extrabold text-[#0891B2]">{state.organization.name}</div>
                <div className="font-mono text-xs text-slate-400">{printTicket.ticketNumber}</div>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
                PAYÉ ✓
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1 text-xs">
                <div className="text-base font-bold text-slate-900">{printTicket.eventName}</div>
                <div className="text-slate-600">
                  Porteur : <strong>{printTicket.holderName}</strong>
                </div>
                <div className="text-slate-600">
                  Quantité : <strong>{printTicket.quantity} entrée(s)</strong> · {printTicket.category}
                </div>
                <div className="text-slate-600">Émis le : {printTicket.issuedAt}</div>
                <div className="text-sm font-extrabold text-[#0891B2] pt-1">
                  Montant réglé : {formatMoney(printTicket.totalEur, state.currencyDisplay)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 p-2 bg-white shrink-0">
                <QRCodeSVG
                  value={`PAYE|${printTicket.ticketNumber}|${printTicket.holderName}|${printTicket.quantity}|${printTicket.totalEur}`}
                  size={110}
                />
              </div>
            </div>

            <div className="text-[11px] text-slate-400 text-center border-t border-slate-100 pt-2">
              Présentez ce QR code à l’accueil pour valider votre entrée et votre paiement.
            </div>

            <div className="flex gap-2 no-print">
              <button
                onClick={() => window.print()}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#0891B2] py-2.5 text-xs font-bold text-white"
              >
                <Printer className="h-4 w-4" /> Imprimer ce billet
              </button>
              <button
                onClick={() => setPrintTicket(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { Award, Copy, FileSpreadsheet, Gift, Mail, Plus, Search, Send, Trash2, UserCheck, Users } from 'lucide-react';
import { sanitizeCsvCell } from '../lib/security';
import { usePms } from '../store/PmsContext';
import type { CrmClient } from '../types/pms';
import { formatMoney } from '../utils/currency';

export const CrmModule: React.FC = () => {
  const { state, addCrmClient, updateCrmClient, deleteCrmClient, sendPromoCampaign } = usePms();
  const clients = state.clients ?? [];
  const campaigns = state.campaigns ?? [];

  const [search, setSearch] = useState('');
  const [segmentFilter, setSegmentFilter] = useState<string>('ALL');

  // New client form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [segment, setSegment] = useState<CrmClient['segment']>('adult');
  const [optInPromo, setOptInPromo] = useState(true);

  // Campaign form
  const [targetSeg, setTargetSeg] = useState<string>('ALL_OPTIN');
  const [promoCode, setPromoCode] = useState(state.promoCodes[0]?.code ?? '');
  const [subject, setSubject] = useState('Offre privilège sur nos prochaines visites & circuits !');
  const [message, setMessage] = useState(
    'Bonjour,\nProfitez de notre offre spéciale fidélité sur vos prochaines réservations avec le code promo ci-joint.'
  );
  const [campaignToast, setCampaignToast] = useState('');

  const filteredClients = clients.filter((c) => {
    const matchSearch =
      !search.trim() ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    const matchSeg = segmentFilter === 'ALL' || c.segment === segmentFilter;
    return matchSearch && matchSeg;
  });

  const targetRecipients = clients.filter((c) => {
    if (!c.optInPromo) return false;
    if (targetSeg === 'ALL_OPTIN') return true;
    return c.segment === targetSeg;
  });

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    addCrmClient({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      segment,
      loyaltyPoints: 50,
      optInPromo,
    });
    setName('');
    setEmail('');
    setPhone('');
  };

  const handleCopyEmailsList = () => {
    const list = targetRecipients.map((c) => c.email).join('; ');
    if (!list) return;
    void navigator.clipboard.writeText(list);
    setCampaignToast(`${targetRecipients.length} adresse(s) e-mail copiée(s) ! Collez-les dans Outlook ou votre boîte mail.`);
    setTimeout(() => setCampaignToast(''), 4000);
  };

  const handleSendCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    sendPromoCampaign({
      subject,
      promoCode: promoCode || undefined,
      message,
      targetSegment: targetSeg,
      recipientCount: targetRecipients.length,
    });
    const list = targetRecipients.map((c) => c.email).join('; ');
    if (list) void navigator.clipboard.writeText(list);
    setCampaignToast(
      `Campagne enregistrée et ${targetRecipients.length} e-mail(s) copiés dans le presse-papier (prêts pour Outlook) !`
    );
    setTimeout(() => setCampaignToast(''), 4500);
  };

  const exportClientsCsv = () => {
    const headers = ['Nom', 'Email', 'Telephone', 'Segment', 'Points Fidelite', 'Reservations', 'Total (EUR)', 'Opt-in Promo'];
    const rows = clients.map((c) => [
      c.name,
      c.email,
      c.phone,
      c.segment,
      c.loyaltyPoints,
      c.bookingsCount,
      c.totalSpentEur,
      c.optInPromo ? 'Oui' : 'Non',
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map((v) => sanitizeCsvCell(v)).join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crm-clients-${state.clock.date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const mailtoBcc = targetRecipients.map((c) => c.email).join(',');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-6 w-6 text-[#0891B2]" /> CRM Clients & Fidélisation
          </h1>
          <p className="text-sm text-slate-500">
            Base clients enregistrée automatiquement lors des réservations, points de fidélité et envoi de promotions.
          </p>
        </div>
        <button
          onClick={exportClientsCsv}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <FileSpreadsheet className="h-4 w-4 text-[#0891B2]" /> Exporter Clients (CSV)
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase text-slate-500">Clients enregistrés</div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">{clients.length}</div>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase text-slate-500">Abonnés aux promotions (Opt-in)</div>
          <div className="mt-2 text-3xl font-extrabold text-[#0891B2]">
            {clients.filter((c) => c.optInPromo).length}
          </div>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase text-slate-500">Campagnes envoyées</div>
          <div className="mt-2 text-3xl font-extrabold text-[#F97316]">{campaigns.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left 7 cols: Add Client + Clients Directory */}
        <div className="xl:col-span-7 space-y-4">
          <form
            onSubmit={handleAddClient}
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3"
          >
            <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#0891B2]" /> Ajouter un client manuellement (+50 pts bienvenue)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nom complet"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
                required
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Adresse e-mail"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
                required
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Téléphone"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value as CrmClient['segment'])}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
              >
                <option value="adult">Standard</option>
                <option value="vip">VIP Fidèle</option>
                <option value="group">Groupe</option>
                <option value="resident">Résident</option>
              </select>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={optInPromo}
                  onChange={(e) => setOptInPromo(e.target.checked)}
                />
                Accepte de recevoir des offres promotionnelles par e-mail
              </label>
              <button
                type="submit"
                className="rounded-xl bg-[#0891B2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e7490]"
              >
                Enregistrer le client
              </button>
            </div>
          </form>

          {/* Search & List */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher par nom ou e-mail..."
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs"
                />
              </div>
              <select
                value={segmentFilter}
                onChange={(e) => setSegmentFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
              >
                <option value="ALL">Tous les segments</option>
                <option value="vip">VIP</option>
                <option value="group">Groupes</option>
                <option value="resident">Résidents</option>
                <option value="adult">Standard</option>
              </select>
            </div>

            {filteredClients.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Aucun client enregistré pour le moment. Les clients sont ajoutés automatiquement lors des réservations
                ou via le formulaire ci-dessus.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredClients.map((c) => (
                  <div key={c.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        {c.name}
                        <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-[10px] font-bold uppercase text-[#0891B2]">
                          {c.segment}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#EA580C]">
                          <Award className="h-3 w-3" /> {c.loyaltyPoints} pts
                        </span>
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        {c.email} {c.phone ? `· ${c.phone}` : ''} · {c.bookingsCount} rés. (
                        {formatMoney(c.totalSpentEur, state.currencyDisplay)})
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateCrmClient({ ...c, loyaltyPoints: c.loyaltyPoints + 25 })}
                        title="Offrir 25 points fidélité"
                        className="rounded-lg border border-orange-200 bg-orange-50 px-2 py-1 text-[11px] font-semibold text-[#EA580C] hover:bg-orange-100"
                      >
                        <Gift className="h-3 w-3 inline mr-1" />
                        +25 pts
                      </button>
                      <button
                        onClick={() => updateCrmClient({ ...c, optInPromo: !c.optInPromo })}
                        className={`rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                          c.optInPromo
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 text-slate-400'
                        }`}
                      >
                        <UserCheck className="h-3 w-3 inline mr-1" />
                        {c.optInPromo ? 'Opt-in' : 'Opt-out'}
                      </button>
                      <button
                        onClick={() => deleteCrmClient(c.id)}
                        className="rounded-lg border border-rose-200 p-1 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 5 cols: Promo Campaign Composer */}
        <div className="xl:col-span-5 space-y-4">
          <form
            onSubmit={handleSendCampaign}
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3"
          >
            <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#F97316]" /> Envoyer une Promotion / Fidélisation
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Cible</label>
                <select
                  value={targetSeg}
                  onChange={(e) => setTargetSeg(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
                >
                  <option value="ALL_OPTIN">Tous abonnés ({clients.filter((c) => c.optInPromo).length})</option>
                  <option value="vip">Clients VIP</option>
                  <option value="group">Groupes</option>
                  <option value="resident">Résidents</option>
                  <option value="adult">Standard</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Code promo joint</label>
                <select
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-mono"
                >
                  <option value="">Aucun</option>
                  {state.promoCodes.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.code} (-{p.discountPct}%)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Objet de l’e-mail</label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Message</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                required
              />
            </div>

            {campaignToast && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-xs font-semibold text-emerald-800">
                {campaignToast}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#F97316] py-2.5 text-xs font-bold text-white hover:bg-[#ea580c]"
              >
                <Send className="h-3.5 w-3.5" /> Lancer & Copier ({targetRecipients.length})
              </button>
              <button
                type="button"
                onClick={handleCopyEmailsList}
                disabled={targetRecipients.length === 0}
                className="flex items-center gap-1.5 rounded-xl border border-[#0891B2] px-3.5 py-2.5 text-xs font-semibold text-[#0891B2] hover:bg-cyan-50 disabled:opacity-40"
              >
                <Copy className="h-3.5 w-3.5" /> Copier la liste de mails
              </button>
            </div>
          </form>

          {campaigns.length > 0 && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-2">
              <h3 className="font-bold text-slate-900 text-xs">Historique des campagnes ({campaigns.length})</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
                {campaigns.map((cmp) => (
                  <div key={cmp.id} className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                    <div className="font-bold text-slate-800">{cmp.subject}</div>
                    <div className="text-[11px] text-slate-500">
                      {cmp.sentAt} · {cmp.recipientCount} destinataire(s){' '}
                      {cmp.promoCode ? `· Code : ${cmp.promoCode}` : ''}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

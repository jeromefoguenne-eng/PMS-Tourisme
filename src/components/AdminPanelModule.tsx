import React from 'react';
import {
  Activity,
  BedDouble,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { usePms } from '../store/PmsContext';
import { formatMoney } from '../utils/currency';

export const AdminPanelModule: React.FC = () => {
  const {
    state,
    members,
    currentMember,
    memberStats,
    switchAccount,
    toggleMemberStatus,
    deleteMember,
  } = usePms();

  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.status === 'active').length;
  const totalRoomsBooked = Object.values(memberStats).reduce((s, st) => s + st.roomsBookedCount, 0);
  const totalItemsSold = Object.values(memberStats).reduce((s, st) => s + st.itemsSoldCount, 0);
  const totalRevenueEur = Object.values(memberStats).reduce((s, st) => s + st.totalRevenueEur, 0);

  const exportMembersCsv = () => {
    const headers = [
      'ID',
      'Entreprise',
      'Gerant',
      'Email',
      'Pays',
      'Statut',
      'Charte Acceptee',
      'Chambres Reservees',
      'Elements Vendus',
      'CA (EUR)',
      'Reservations',
      'Billets',
      'PNRs GDS',
    ];
    const rows = members.map((m) => {
      const st = memberStats[m.id];
      return [
        m.id,
        m.companyName,
        m.ownerName,
        m.email,
        m.country,
        m.status,
        m.charterAccepted ? m.charterAcceptedAt : 'Non',
        st?.roomsBookedCount ?? 0,
        st?.itemsSoldCount ?? 0,
        st?.totalRevenueEur ?? 0,
        st?.reservationsCount ?? 0,
        st?.ticketsCount ?? 0,
        st?.pnrsCount ?? 0,
      ];
    });
    const csv =
      '\uFEFF' + [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `opentourismpms-admin-stats-${state.clock.date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[#0F4C5C]" /> Espace Admin — Gestion Membres & Statistiques
          </h1>
          <p className="text-sm text-slate-500">
            Supervision des entreprises inscrites sur OpenTourismPMS, suivi de la charte et collecte des statistiques
            d’usage.
          </p>
        </div>

        <button
          onClick={exportMembersCsv}
          className="flex items-center gap-1.5 rounded-xl bg-[#0F4C5C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0b3a47]"
        >
          <FileSpreadsheet className="h-4 w-4" /> Exporter Statistiques Membres (CSV)
        </button>
      </div>

      {/* Global KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Membres / Entreprises</span>
            <Users className="h-4 w-4 text-[#0F4C5C]" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">{totalMembers}</div>
          <div className="mt-1 text-xs text-emerald-700 font-medium">{activeMembers} actif(s) · 100% charte signée</div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Chambres Réservées (Total)</span>
            <BedDouble className="h-4 w-4 text-[#0F4C5C]" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">{totalRoomsBooked}</div>
          <div className="mt-1 text-xs text-slate-400">Cumul tous espaces membres</div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Éléments Vendus</span>
            <ShoppingBag className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">{totalItemsSold}</div>
          <div className="mt-1 text-xs text-slate-400">Prestations, circuits & billets</div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>CA Cumulé Plateforme</span>
            <Activity className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900">
            {formatMoney(totalRevenueEur, state.currencyDisplay)}
          </div>
        </div>
      </div>

      {/* Members Table & Usage Analytics */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
          <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#0F4C5C]" /> Annuaire des Membres & Télémétrie d’Usage
          </h2>
          <span className="text-xs text-slate-400">Données actualisées en temps réel</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Entreprise & Gérant</th>
                <th className="px-4 py-3">Charte</th>
                <th className="px-4 py-3">Chambres</th>
                <th className="px-4 py-3">Ventes (pax/tkt)</th>
                <th className="px-4 py-3">Chiffre d’affaires</th>
                <th className="px-4 py-3">Modules utilisés</th>
                <th className="px-4 py-3">Actions Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.map((m) => {
                const st = memberStats[m.id];
                const topMods = st
                  ? Object.entries(st.moduleUsageCounts)
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 3)
                  : [];

                return (
                  <tr key={m.id} className={m.status === 'suspended' ? 'bg-rose-50/40' : 'hover:bg-slate-50/60'}>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        {m.companyName}
                        {m.role === 'admin' && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            ADMIN
                          </span>
                        )}
                        {currentMember.id === m.id && (
                          <span className="rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold text-[#0F4C5C]">
                            ACTIF
                          </span>
                        )}
                      </div>
                      <div className="text-slate-500">
                        {m.ownerName} · {m.email} · {m.country}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {m.charterAccepted ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5" /> {m.charterAcceptedAt}
                        </span>
                      ) : (
                        <span className="text-rose-600 font-semibold">Non</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">{st?.roomsBookedCount ?? 0}</td>
                    <td className="px-4 py-3 font-semibold text-slate-700">{st?.itemsSoldCount ?? 0}</td>
                    <td className="px-4 py-3 font-bold text-[#0F4C5C]">
                      {formatMoney(st?.totalRevenueEur ?? 0, state.currencyDisplay)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {topMods.map(([mod, count]) => (
                          <span
                            key={mod}
                            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-700"
                          >
                            {mod}:{count}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => switchAccount(m.id)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Ouvrir
                        </button>
                        {m.role !== 'admin' && (
                          <>
                            <button
                              onClick={() => toggleMemberStatus(m.id)}
                              title={m.status === 'active' ? 'Suspendre' : 'Réactiver'}
                              className={`rounded-lg p-1.5 border ${
                                m.status === 'active'
                                  ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
                                  : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                              }`}
                            >
                              {m.status === 'active' ? (
                                <UserX className="h-3.5 w-3.5" />
                              ) : (
                                <UserCheck className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Supprimer le membre ${m.companyName} ?`)) {
                                  deleteMember(m.id);
                                }
                              }}
                              title="Supprimer"
                              className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hosting note */}
      <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4 text-xs text-slate-700 leading-relaxed">
        <strong>Architecture GitHub Pages (100 % gratuite) :</strong> Chaque membre créé sur cet appareil dispose de son
        espace de travail isolé et sauvegardé localement (<code>localStorage</code>), avec agrégation immédiate dans cet
        Espace Admin. Pour centraliser les statistiques de centaines d’entreprises distantes depuis différents
        ordinateurs sur Internet, un connecteur gratuit <strong>Supabase (PostgreSQL)</strong> pourra être branché en
        complément sans modifier l’interface.
      </div>
    </div>
  );
};

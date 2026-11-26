import React, { useMemo, useState } from 'react';
import {
  Activity,
  BedDouble,
  Building2,
  CheckCircle2,
  Copy,
  Database,
  Download,
  Eye,
  FileSpreadsheet,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { sanitizeCsvCell } from '../lib/security';
import { loadCloudConfig, saveCloudConfig, SUPABASE_SQL_SCHEMA } from '../lib/supabaseSync';
import { usePms } from '../store/PmsContext';
import { formatMoney } from '../utils/currency';
import { SimpleBarChart } from './AnalyticsCharts';

export const AdminPanelModule: React.FC = () => {
  const {
    state,
    members,
    currentMember,
    memberStats,
    siteVisits,
    switchAccount,
    toggleMemberStatus,
    changeMemberRole,
    deleteMember,
    syncCloudNow,
  } = usePms();

  const [cloudCfg, setCloudCfg] = useState(loadCloudConfig);
  const [syncMessage, setSyncMessage] = useState('');
  const [emailsCopied, setEmailsCopied] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.status === 'active').length;
  const totalRoomsBooked = Object.values(memberStats).reduce((s, st) => s + st.roomsBookedCount, 0);
  const totalItemsSold = Object.values(memberStats).reduce((s, st) => s + st.itemsSoldCount, 0);
  const totalRevenueEur = Object.values(memberStats).reduce((s, st) => s + st.totalRevenueEur, 0);

  const deviceBreakdown = useMemo(() => {
    const d = { desktop: 0, tablet: 0, mobile: 0 };
    siteVisits.forEach((v) => {
      d[v.device] = (d[v.device] || 0) + 1;
    });
    return d;
  }, [siteVisits]);

  const memberSalesChart = useMemo(
    () =>
      members.map((m) => {
        const st = memberStats[m.id];
        return {
          label: m.companyName.split(' ')[0],
          value: st?.itemsSoldCount ?? 0,
          tooltip: `${m.companyName}: ${st?.itemsSoldCount ?? 0} ventes`,
        };
      }),
    [members, memberStats]
  );

  const moduleUsageChart = useMemo(() => {
    const totals: Record<string, number> = {};
    Object.values(memberStats).forEach((st) => {
      Object.entries(st.moduleUsageCounts).forEach(([mod, count]) => {
        totals[mod] = (totals[mod] ?? 0) + count;
      });
    });
    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([mod, count]) => ({
        label: mod.replace('_', ' '),
        value: count,
        tooltip: `${mod}: ${count} vues`,
      }));
  }, [memberStats]);

  const exportMembersCsv = () => {
    const headers = [
      'ID',
      'Entreprise',
      'Gerant',
      'Email',
      'Pays',
      'Role',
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
        m.role,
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
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map((v) => sanitizeCsvCell(v)).join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `opentourismpms-admin-stats-${state.clock.date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportDatasetJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      globalSummary: {
        totalMembers,
        activeMembers,
        totalRoomsBooked,
        totalItemsSold,
        totalRevenueEur,
        totalSiteVisits: siteVisits.length,
        deviceBreakdown,
      },
      members: members.map(({ password: _p, ...rest }) => rest),
      memberStats,
      siteVisits,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `opentourismpms-dataset-${state.clock.date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyEmails = () => {
    const list = members.map((m) => m.email).join(', ');
    void navigator.clipboard.writeText(list);
    setEmailsCopied(true);
    setTimeout(() => setEmailsCopied(false), 2000);
  };

  const handleSaveCloud = () => {
    saveCloudConfig(cloudCfg);
    setSyncMessage('Configuration Supabase sauvegardée.');
  };

  const handleSyncNow = async () => {
    saveCloudConfig(cloudCfg);
    setSyncMessage('Synchronisation en cours...');
    const res = await syncCloudNow();
    setSyncMessage(res.message);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[#0F4C5C]" /> Espace Admin — Gestion Membres, Visites & Cloud
          </h1>
          <p className="text-sm text-slate-500">
            Supervision des entreprises inscrites, télémétrie d’usage, visites par appareil, exports et synchro Supabase.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleCopyEmails}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" /> {emailsCopied ? 'Emails copiés !' : 'Copier Emails'}
          </button>
          <button
            onClick={exportMembersCsv}
            className="flex items-center gap-1.5 rounded-xl bg-[#0F4C5C] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0b3a47]"
          >
            <FileSpreadsheet className="h-4 w-4" /> Export CSV
          </button>
          <button
            onClick={exportDatasetJson}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Download className="h-4 w-4" /> Dataset JSON
          </button>
        </div>
      </div>

      {/* 5 Global KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Visites Site</span>
            <Eye className="h-4 w-4 text-[#0F4C5C]" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">{siteVisits.length}</div>
          <div className="mt-1 text-[11px] text-slate-500">
            PC: {deviceBreakdown.desktop} · Tab: {deviceBreakdown.tablet} · Mob: {deviceBreakdown.mobile}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Membres</span>
            <Users className="h-4 w-4 text-[#0F4C5C]" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">{totalMembers}</div>
          <div className="mt-1 text-xs text-emerald-700 font-medium">{activeMembers} actif(s) · 100% charte</div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Chambres Réservées</span>
            <BedDouble className="h-4 w-4 text-[#0F4C5C]" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">{totalRoomsBooked}</div>
          <div className="mt-1 text-xs text-slate-400">Cumul espaces membres</div>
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
            <span>CA Cumulé</span>
            <Activity className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900">
            {formatMoney(totalRevenueEur, state.currencyDisplay)}
          </div>
        </div>
      </div>

      {/* SVG Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SimpleBarChart
          title="Volume des ventes par membre"
          subtitle="Nombre total de prestations, nuitées et billets vendus"
          data={memberSalesChart}
          color="#0F4C5C"
        />
        <SimpleBarChart
          title="Modules les plus utilisés sur OpenTourismPMS"
          subtitle="Nombre de consultations par module (tous membres)"
          data={moduleUsageChart}
          color="#D97706"
        />
      </div>

      {/* Members Table & Usage Analytics */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
          <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#0F4C5C]" /> Annuaire des Membres, Rôles & Télémétrie
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Entreprise & Gérant</th>
                <th className="px-4 py-3">Rôle</th>
                <th className="px-4 py-3">Charte</th>
                <th className="px-4 py-3">Chambres</th>
                <th className="px-4 py-3">Ventes</th>
                <th className="px-4 py-3">Chiffre d’affaires</th>
                <th className="px-4 py-3">Actions Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.map((m) => {
                const st = memberStats[m.id];
                return (
                  <tr key={m.id} className={m.status === 'suspended' ? 'bg-rose-50/40' : 'hover:bg-slate-50/60'}>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        {m.companyName}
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
                      <select
                        value={m.role}
                        onChange={(e) => changeMemberRole(m.id, e.target.value as 'member' | 'admin')}
                        disabled={m.id === 'mem-admin'}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                      >
                        <option value="member">Membre</option>
                        <option value="admin">Admin</option>
                      </select>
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

      {/* Supabase Multi-Device Cloud Sync */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Database className="h-4 w-4 text-[#0F4C5C]" /> Synchronisation Cloud Multi-Appareils (Supabase Gratuit)
            </h3>
            <p className="text-xs text-slate-500">
              Branchez un projet Supabase gratuit pour centraliser les comptes membres, visites et statistiques entre
              plusieurs ordinateurs sur Internet.
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={cloudCfg.enabled}
              onChange={(e) => setCloudCfg({ ...cloudCfg, enabled: e.target.checked })}
            />
            Activer synchro Cloud
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            value={cloudCfg.supabaseUrl}
            onChange={(e) => setCloudCfg({ ...cloudCfg, supabaseUrl: e.target.value })}
            placeholder="https://votre-projet.supabase.co"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"
          />
          <input
            type="password"
            value={cloudCfg.supabaseAnonKey}
            onChange={(e) => setCloudCfg({ ...cloudCfg, supabaseAnonKey: e.target.value })}
            placeholder="Clé publique Supabase (anon key)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleSaveCloud}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Enregistrer config
          </button>
          <button
            onClick={() => void handleSyncNow()}
            className="flex items-center gap-1.5 rounded-xl bg-[#0F4C5C] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0b3a47]"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Synchroniser maintenant
          </button>
          <button
            onClick={() => {
              void navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
              setSqlCopied(true);
              setTimeout(() => setSqlCopied(false), 2000);
            }}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {sqlCopied ? 'Script SQL copié !' : 'Copier le script SQL Supabase'}
          </button>
          {syncMessage && <span className="text-xs font-semibold text-[#0F4C5C]">{syncMessage}</span>}
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Copy,
  Database,
  Download,
  Eye,
  FileSpreadsheet,
  Mail,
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

type AdminTab = 'stats' | 'members' | 'emails' | 'activity';

export const AdminPanelModule: React.FC = () => {
  const {
    state,
    members,
    currentMember,
    memberStats,
    siteVisits,
    toggleMemberStatus,
    changeMemberRole,
    deleteMember,
    syncCloudNow,
  } = usePms();

  const [adminTab, setAdminTab] = useState<AdminTab>('stats');
  const [filterMemberId, setFilterMemberId] = useState<string>('ALL');
  const [cloudCfg, setCloudCfg] = useState(loadCloudConfig);
  const [syncMessage, setSyncMessage] = useState('');
  const [emailsCopied, setEmailsCopied] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  const visibleMembers =
    filterMemberId === 'ALL' ? members : members.filter((m) => m.id === filterMemberId);

  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.status === 'active').length;
  const totalReservationsCount = visibleMembers.reduce(
    (s, m) => s + (memberStats[m.id]?.reservationsCount ?? 0),
    0
  );
  const totalItemsSold = visibleMembers.reduce(
    (s, m) => s + (memberStats[m.id]?.itemsSoldCount ?? 0),
    0
  );
  const totalRevenueEur = visibleMembers.reduce(
    (s, m) => s + (memberStats[m.id]?.totalRevenueEur ?? 0),
    0
  );

  const filteredVisits =
    filterMemberId === 'ALL' ? siteVisits : siteVisits.filter((v) => v.memberId === filterMemberId);

  const deviceBreakdown = useMemo(() => {
    const d = { desktop: 0, tablet: 0, mobile: 0 };
    filteredVisits.forEach((v) => {
      d[v.device] = (d[v.device] || 0) + 1;
    });
    return d;
  }, [filteredVisits]);

  const memberSalesChart = useMemo(
    () =>
      visibleMembers.map((m) => {
        const st = memberStats[m.id];
        return {
          label: m.companyName.split(' ')[0],
          value: st?.itemsSoldCount ?? 0,
          tooltip: `${m.companyName}: ${st?.itemsSoldCount ?? 0} ventes`,
        };
      }),
    [visibleMembers, memberStats]
  );

  const moduleUsageChart = useMemo(() => {
    const totals: Record<string, number> = {};
    visibleMembers.forEach((m) => {
      const st = memberStats[m.id];
      if (!st) return;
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
  }, [visibleMembers, memberStats]);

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
        totalReservationsCount,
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
      {/* Header & Exports */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#0891B2]" /> Espace Administrateur — Statistiques, Visites & Comptes
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Statistiques globales tourisme & loisirs, gestion des membres, e-mails et synchronisation Supabase.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterMemberId}
            onChange={(e) => setFilterMemberId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="ALL">Tous les membres ({members.length})</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.companyName}
              </option>
            ))}
          </select>
          <button
            onClick={exportMembersCsv}
            className="flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0e7490]"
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

      {/* 4 Navigation Tabs (aligned with Open Hotel PMS) */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-xs text-xs font-semibold">
        {[
          { id: 'stats', label: 'Statistiques & Graphiques', icon: Eye },
          { id: 'members', label: `Membres & Droits (${members.length})`, icon: Users },
          { id: 'emails', label: 'E-mails & Contacts', icon: Mail },
          { id: 'activity', label: 'Activité & Cloud Sync', icon: Database },
        ].map((t) => {
          const Icon = t.icon;
          const active = adminTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setAdminTab(t.id as AdminTab)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 transition ${
                active
                  ? 'bg-[#0891B2] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Statistics & Charts */}
      {adminTab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
                <span>Visites Site</span>
                <Eye className="h-4 w-4 text-[#0891B2]" />
              </div>
              <div className="mt-2 text-3xl font-extrabold text-slate-900">{filteredVisits.length}</div>
              <div className="mt-1 text-[11px] text-slate-500">
                PC: {deviceBreakdown.desktop} · Tab: {deviceBreakdown.tablet} · Mob: {deviceBreakdown.mobile}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
                <span>Membres</span>
                <Users className="h-4 w-4 text-[#0891B2]" />
              </div>
              <div className="mt-2 text-3xl font-extrabold text-slate-900">{totalMembers}</div>
              <div className="mt-1 text-xs text-emerald-700 font-medium">{activeMembers} actif(s) · 100% charte</div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
                <span>Réservations</span>
                <CalendarCheck className="h-4 w-4 text-[#0891B2]" />
              </div>
              <div className="mt-2 text-3xl font-extrabold text-slate-900">{totalReservationsCount}</div>
              <div className="mt-1 text-xs text-slate-400">Visites, circuits & activités</div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
                <span>Éléments Vendus</span>
                <ShoppingBag className="h-4 w-4 text-[#F97316]" />
              </div>
              <div className="mt-2 text-3xl font-extrabold text-slate-900">{totalItemsSold}</div>
              <div className="mt-1 text-xs text-slate-400">Visites, circuits & billets</div>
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SimpleBarChart
              title="Volume des ventes par membre"
              subtitle="Prestations touristiques et billets vendus"
              data={memberSalesChart}
              color="#0891B2"
            />
            <SimpleBarChart
              title="Modules les plus utilisés sur OpenTourismPMS"
              subtitle="Consultations par module (tous membres)"
              data={moduleUsageChart}
              color="#F97316"
            />
          </div>
        </div>
      )}

      {/* TAB 2: Members & Rights */}
      {adminTab === 'members' && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-xs overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
            <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#0891B2]" /> Annuaire des Membres, Rôles & Télémétrie
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Entreprise & Gérant</th>
                  <th className="px-4 py-3">Rôle</th>
                  <th className="px-4 py-3">Charte</th>
                  <th className="px-4 py-3">Réservations</th>
                  <th className="px-4 py-3">Ventes</th>
                  <th className="px-4 py-3">Chiffre d’affaires</th>
                  <th className="px-4 py-3">Actions Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleMembers.map((m) => {
                  const st = memberStats[m.id];
                  return (
                    <tr key={m.id} className={m.status === 'suspended' ? 'bg-rose-50/40' : 'hover:bg-slate-50/60'}>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          {m.companyName}
                          {currentMember.id === m.id && (
                            <span className="rounded bg-cyan-100 px-1.5 py-0.5 text-[10px] font-bold text-[#0891B2]">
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
                      <td className="px-4 py-3 font-bold text-slate-900">{st?.reservationsCount ?? 0}</td>
                      <td className="px-4 py-3 font-semibold text-slate-700">{st?.itemsSoldCount ?? 0}</td>
                      <td className="px-4 py-3 font-bold text-[#0891B2]">
                        {formatMoney(st?.totalRevenueEur ?? 0, state.currencyDisplay)}
                      </td>
                      <td className="px-4 py-3">
                        {m.role !== 'admin' && (
                          <div className="flex items-center gap-1.5">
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
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Emails & Contacts */}
      {adminTab === 'emails' && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#0891B2]" /> Liste des E-mails & Contacts Entreprises ({members.length})
              </h2>
              <p className="text-xs text-slate-500">
                Exportez ou copiez les adresses e-mail des responsables inscrits en 1 clic.
              </p>
            </div>
            <button
              onClick={handleCopyEmails}
              className="flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e7490]"
            >
              <Copy className="h-3.5 w-3.5" /> {emailsCopied ? 'E-mails copiés !' : 'Copier tous les e-mails'}
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {members.map((m) => (
              <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                <div>
                  <span className="font-bold text-slate-900">{m.ownerName}</span>
                  <span className="text-slate-400"> · {m.companyName} ({m.country})</span>
                </div>
                <a href={`mailto:${m.email}`} className="font-mono font-semibold text-[#0891B2] hover:underline">
                  {m.email}
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Activity & Cloud Sync */}
      {adminTab === 'activity' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Database className="h-4 w-4 text-[#0891B2]" /> Synchronisation Cloud Multi-Appareils (Supabase Gratuit)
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
                className="flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0e7490]"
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
              {syncMessage && <span className="text-xs font-semibold text-[#0891B2]">{syncMessage}</span>}
            </div>
          </div>

          {/* Recent Site Visits */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm">Dernières visites enregistrées ({filteredVisits.length})</h3>
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
              {filteredVisits
                .slice(-20)
                .reverse()
                .map((v) => (
                  <div key={v.id} className="flex justify-between py-2">
                    <span className="font-mono text-slate-500">{v.timestamp}</span>
                    <span className="font-semibold text-slate-800">{v.memberId}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 uppercase font-mono text-[10px]">
                      {v.device}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

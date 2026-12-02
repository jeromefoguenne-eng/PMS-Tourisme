import React, { useRef, useState } from 'react';
import { Download, FileSpreadsheet, Plus, Printer, Upload } from 'lucide-react';
import { sanitizeCsvCell } from '../lib/security';
import { usePms } from '../store/PmsContext';
import type { ModuleId } from '../types/pms';
import { formatMoney } from '../utils/currency';

export const ReportsModule: React.FC = () => {
  const { state, addTeacherScenario, importStateJson } = usePms();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Teacher scenario creator
  const [scTitle, setScTitle] = useState('');
  const [scBrief, setScBrief] = useState('');
  const [scLevel, setScLevel] = useState<1 | 2 | 3 | 4 | 5 | 6>(3);
  const [scModule, setScModule] = useState<ModuleId>('reservations');

  const totalResRevenueEur = state.reservations
    .filter((r) => r.status === 'paid' || r.status === 'confirmed')
    .reduce((s, r) => s + r.totalEur, 0);
  const totalTicketsRevenueEur = state.tickets.reduce((s, t) => s + t.totalEur, 0);
  const totalRevenueEur = totalResRevenueEur + totalTicketsRevenueEur;
  const agencyCommissionEur = totalRevenueEur * state.organization.agencyCommissionRate;
  const supplierRetroEur = totalRevenueEur - agencyCommissionEur;

  const errorLogs = state.logs.filter((l) => l.isError);

  const exportCsv = () => {
    const headers = ['Etudiant', 'Cohorte', 'Scenario', 'Mode', 'Score', 'Max', 'Date', 'Verrouille'];
    const rows = state.evaluations.map((e) => [
      e.studentName,
      e.cohort,
      e.scenarioTitle,
      e.mode,
      e.score,
      e.maxScore,
      e.completedAt,
      e.locked ? 'Oui' : 'Non',
    ]);
    const csvContent =
      '\uFEFF' + [headers, ...rows].map((r) => r.map((v) => sanitizeCsvCell(v)).join(';')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pms-t-notes-${state.clock.date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJsonBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pms-t-session-${state.clock.date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const ok = importStateJson(reader.result);
        alert(ok ? 'Session importée avec succès !' : 'Fichier JSON invalide.');
      }
    };
    reader.readAsText(file);
  };

  const handleCreateScenario = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scTitle.trim() || !scBrief.trim()) return;
    addTeacherScenario({
      code: `SC-PROF-${state.scenarios.length + 1}`,
      level: scLevel,
      title: scTitle.trim(),
      titleEn: scTitle.trim(),
      category: 'management',
      difficulty: 'intermediate',
      brief: scBrief.trim(),
      briefEn: scBrief.trim(),
      objectives: ['Compléter la procédure demandée par l’enseignant'],
      expectedModule: scModule,
      maxPoints: 150,
      hint: 'Suivez les consignes du scénario enseignant.',
    });
    setScTitle('');
    setScBrief('');
    alert('Scénario ajouté et activé pour la classe !');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">7. Comptabilité, Pilotage & Suivi Pédagogique</h1>
          <p className="text-sm text-slate-500">
            Chiffre d’affaires, commissions, rétrocessions fournisseurs, journal des erreurs et exports CSV/Excel/PDF.
          </p>
          <p className="mt-1 text-xs text-[#0891B2] bg-cyan-50/60 border border-cyan-100 rounded-lg px-3 py-1.5 inline-block">
            💡 <strong>À quoi sert ce module ?</strong> C’est votre tableau de bord financier & pédagogique : il calcule
            automatiquement vos recettes, vos commissions d’agence, ce que vous devez reverser aux prestataires et permet d’exporter vos bilans.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 no-print">
          <button
            onClick={exportCsv}
            className="flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0e7490]"
          >
            <FileSpreadsheet className="h-4 w-4" /> Exporter Notes (CSV / Excel)
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" /> Imprimer / PDF
          </button>
          <button
            onClick={exportJsonBackup}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" /> Sauvegarde JSON
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Upload className="h-4 w-4" /> Importer JSON
          </button>
          <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportJson} className="hidden" />
        </div>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase text-slate-500">Chiffre d’affaires consolidé</div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {formatMoney(totalRevenueEur, state.currencyDisplay)}
          </div>
          <div className="mt-1 text-xs text-slate-400">Réservations + Billetterie</div>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase text-slate-500">
            Commissions Agence ({Math.round(state.organization.agencyCommissionRate * 100)}%)
          </div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-700">
            {formatMoney(agencyCommissionEur, state.currencyDisplay)}
          </div>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase text-slate-500">Rétrocessions Prestataires</div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {formatMoney(supplierRetroEur, state.currencyDisplay)}
          </div>
        </div>
      </div>

      {/* Evaluations & Teacher Tools */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-900">Tableau des Évaluations & Résultats Cohorte</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2.5">Étudiant</th>
                  <th className="px-3 py-2.5">Scénario</th>
                  <th className="px-3 py-2.5">Mode</th>
                  <th className="px-3 py-2.5">Note</th>
                  <th className="px-3 py-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.evaluations.map((ev) => (
                  <tr key={ev.id}>
                    <td className="px-3 py-2.5 font-semibold text-slate-900">{ev.studentName}</td>
                    <td className="px-3 py-2.5">{ev.scenarioTitle}</td>
                    <td className="px-3 py-2.5 uppercase font-mono">{ev.mode}</td>
                    <td className="px-3 py-2.5 font-bold text-[#0891B2]">
                      {ev.score}/{ev.maxScore}
                    </td>
                    <td className="px-3 py-2.5 text-slate-500">{ev.completedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-5 space-y-5">
          {/* Teacher Scenario Creator */}
          {(state.role === 'teacher' || state.role === 'admin') && (
            <form
              onSubmit={handleCreateScenario}
              className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs space-y-3"
            >
              <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <Plus className="h-4 w-4 text-[#0891B2]" /> Créer un Scénario Enseignant
              </h3>
              <input
                value={scTitle}
                onChange={(e) => setScTitle(e.target.value)}
                placeholder="Titre du scénario..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                required
              />
              <textarea
                value={scBrief}
                onChange={(e) => setScBrief(e.target.value)}
                placeholder="Consigne détaillée pour les étudiants..."
                rows={3}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={scLevel}
                  onChange={(e) => setScLevel(Number(e.target.value) as typeof scLevel)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                >
                  {[1, 2, 3, 4, 5, 6].map((l) => (
                    <option key={l} value={l}>
                      Niveau {l}
                    </option>
                  ))}
                </select>
                <select
                  value={scModule}
                  onChange={(e) => setScModule(e.target.value as ModuleId)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                >
                  <option value="reservations">Réservations</option>
                  <option value="circuits">Circuits</option>
                  <option value="ticketing">Billetterie</option>
                  <option value="gds">GDS</option>
                  <option value="tourism_info">Office de Tourisme</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#0891B2] py-2 text-xs font-semibold text-white"
              >
                Publier & Assigner à la classe
              </button>
            </form>
          )}

          {/* Error & Action Log */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm">
              Journal des actions & Erreurs détectées ({errorLogs.length})
            </h3>
            <div className="max-h-60 overflow-y-auto space-y-2 text-xs">
              {state.logs.slice(0, 15).map((l) => (
                <div
                  key={l.id}
                  className={`rounded-lg p-2.5 border ${
                    l.isError ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-slate-100 bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex justify-between font-semibold">
                    <span>{l.action}</span>
                    <span className="font-mono text-[10px] text-slate-400">{l.timestamp}</span>
                  </div>
                  <div className="text-[11px] mt-0.5">{l.details}</div>
                  {l.errorFeedback && <div className="mt-1 text-[11px] font-medium text-amber-800">💡 {l.errorFeedback}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

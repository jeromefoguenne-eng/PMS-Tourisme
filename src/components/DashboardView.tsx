import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Lightbulb,
  Play,
  Send,
  ShieldAlert,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { translations } from '../i18n/translations';
import { usePms } from '../store/PmsContext';
import { calculateCircuitFinancials, formatMoney } from '../utils/currency';

export const DashboardView: React.FC = () => {
  const {
    state,
    setActiveModule,
    runGdsCommand,
    completeScenario,
    injectIncident,
  } = usePms();

  const [quickCmd, setQuickCmd] = useState('');
  const t = translations[state.language];

  const activeScenario = state.scenarios.find((s) => s.id === state.activeScenarioId) ?? state.scenarios[0];
  const isCompleted = state.completedScenarioIds.includes(activeScenario.id);

  // KPI calculations
  const totalCapacity = state.products.reduce((s, p) => s + (p.active ? p.capacity : 0), 0);
  const totalBooked = state.products.reduce((s, p) => s + (p.active ? p.bookedCount : 0), 0);
  const fillRate = totalCapacity > 0 ? Math.round((totalBooked / totalCapacity) * 100) : 0;

  const paidOrConfirmed = state.reservations.filter((r) => r.status === 'paid' || r.status === 'confirmed');
  const avgBasketEur =
    paidOrConfirmed.length > 0
      ? paidOrConfirmed.reduce((s, r) => s + r.totalEur, 0) / paidOrConfirmed.length
      : 0;

  const avgCircuitMargin =
    state.circuits.length > 0
      ? state.circuits.reduce((s, c) => s + calculateCircuitFinancials(c).marginPct, 0) / state.circuits.length
      : 0;

  const unlockedLevels = Math.min(6, Math.max(1, Math.ceil(state.completedScenarioIds.length / 2) + 1));

  const openClaims = state.reservations.filter((r) => r.claimStatus === 'open');

  const handleQuickGds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCmd.trim()) return;
    runGdsCommand(quickCmd);
    setQuickCmd('');
  };

  return (
    <div className="space-y-6">
      {/* Title + Teacher/Incident Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.dashboard.title}</h1>
          <p className="text-sm text-slate-500">
            {state.organization.name} · {state.organization.city}, {state.organization.country}
          </p>
        </div>

        {(state.role === 'teacher' || state.role === 'admin') && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2">
            <span className="text-xs font-bold text-amber-900 flex items-center gap-1">
              <ShieldAlert className="h-4 w-4 text-amber-600" />
              Injection d’incidents (Prof) :
            </span>
            <button
              onClick={() => injectIncident('overbooking')}
              className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-amber-800 border border-amber-200 hover:bg-amber-100"
            >
              + Surbooking VIP
            </button>
            <button
              onClick={() => injectIncident('claim')}
              className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-amber-800 border border-amber-200 hover:bg-amber-100"
            >
              + Réclamation tarif
            </button>
            <button
              onClick={() => injectIncident('pos_discrepancy')}
              className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-amber-800 border border-amber-200 hover:bg-amber-100"
            >
              + Écart caisse
            </button>
          </div>
        )}
      </div>

      {/* Alert for open claims */}
      {openClaims.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
            <span>
              <strong>{openClaims.length} réclamation(s) / incident(s) en attente</strong> dans le module Réservations.
            </span>
          </div>
          <button
            onClick={() => setActiveModule('reservations')}
            className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
          >
            Traiter maintenant
          </button>
        </div>
      )}

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t.dashboard.fillRate}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{fillRate}%</span>
            <span className="text-xs text-slate-500">
              ({totalBooked}/{totalCapacity} pax)
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t.dashboard.avgBasket}</div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {formatMoney(avgBasketEur, state.currencyDisplay)}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t.dashboard.circuitMargin}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{avgCircuitMargin.toFixed(1)}%</span>
            <span className="text-xs font-semibold text-emerald-600">Cible ≥ 24%</span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>{t.dashboard.studentProgress}</span>
            <span className="flex items-center gap-1 text-amber-600">
              <Award className="h-3.5 w-3.5" /> {state.points} pts
            </span>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">Niveau {unlockedLevels}/6</div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#0891B2] transition-all"
              style={{ width: `${(unlockedLevels / 6) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Split: Left 60% Planning & Capacities, Right 40% Mini GDS + Pedagogical Coach */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left 7 cols */}
        <div className="xl:col-span-7 space-y-5">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">{t.dashboard.planningTitle}</h2>
              <button
                onClick={() => setActiveModule('reservations')}
                className="text-xs font-semibold text-[#0891B2] hover:underline"
              >
                Gérer les réservations →
              </button>
            </div>

            <div className="space-y-4">
              {state.products.slice(0, 5).map((prod) => {
                const pct = Math.min(100, Math.round((prod.bookedCount / prod.capacity) * 100));
                const isFull = prod.bookedCount >= prod.capacity;
                return (
                  <div key={prod.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div>
                        <span className="font-semibold text-slate-800">
                          {state.language === 'fr' ? prod.name : prod.nameEn}
                        </span>
                        <span className="ml-2 text-xs text-slate-400 font-mono">{prod.code}</span>
                      </div>
                      <span className={`text-xs font-bold ${isFull ? 'text-amber-600' : 'text-slate-600'}`}>
                        {prod.bookedCount}/{prod.capacity} pax {isFull ? '· Complet' : ''}
                      </span>
                    </div>
                    <div className="h-6 w-full rounded-lg bg-slate-100 overflow-hidden relative">
                      <div
                        className={`h-full rounded-lg flex items-center px-3 text-xs font-semibold text-white transition-all ${
                          isFull ? 'bg-[#D97706]' : 'bg-[#0891B2]'
                        }`}
                        style={{ width: `${Math.max(12, pct)}%` }}
                      >
                        {pct}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Scenario Brief Card */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-[#0891B2]">
                    {activeScenario.code} · Niveau {activeScenario.level}
                  </span>
                  {activeScenario.isAnglophone && (
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      Anglophone Client
                    </span>
                  )}
                  {isCompleted && (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Validé
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900">
                  {state.language === 'fr' ? activeScenario.title : activeScenario.titleEn}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {state.language === 'fr' ? activeScenario.brief : activeScenario.briefEn}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveModule(activeScenario.expectedModule)}
                  className="flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0e7490]"
                >
                  <Play className="h-3.5 w-3.5" /> Ouvrir le module
                </button>
                {!isCompleted && (
                  <button
                    onClick={() => completeScenario(activeScenario.id)}
                    className="flex items-center gap-1.5 rounded-xl border border-emerald-600 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Valider (+{activeScenario.maxPoints} pts)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Mini-Terminal GDS + Conseil Pédagogique */}
        <div className="xl:col-span-5 space-y-5">
          {/* Dark Mini-Terminal GDS */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4 text-slate-100 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <Terminal className="h-4 w-4 text-emerald-400" />
                <span>{t.dashboard.gdsPreviewTitle}</span>
              </div>
              <button
                onClick={() => setActiveModule('gds')}
                className="text-[11px] font-semibold text-emerald-400 hover:underline"
              >
                Plein écran →
              </button>
            </div>

            <div className="h-36 overflow-y-auto font-mono text-xs space-y-1 pr-1">
              {state.terminalHistory.slice(-8).map((line) => (
                <div
                  key={line.id}
                  className={
                    line.type === 'error'
                      ? 'text-rose-400'
                      : line.type === 'success'
                        ? 'text-emerald-400 font-semibold'
                        : line.type === 'input'
                          ? 'text-amber-300'
                          : 'text-emerald-300/90'
                  }
                >
                  {line.type === 'input' ? `> ${line.text}` : line.text}
                </div>
              ))}
            </div>

            <form onSubmit={handleQuickGds} className="mt-3 flex gap-2">
              <input
                type="text"
                value={quickCmd}
                onChange={(e) => setQuickCmd(e.target.value)}
                placeholder="Ex: AN25NOVCOOPAR ou HELP"
                className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs text-emerald-300 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          {/* Conseil Pédagogique Card (Disabled in Exam mode) */}
          {state.mode !== 'exam' ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Lightbulb className="h-4 w-4 text-amber-600" />
                <span>{t.dashboard.coachTitle}</span>
              </div>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">{activeScenario.hint}</p>
              {state.badges.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {state.badges.map((b) => (
                    <span
                      key={b}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200"
                    >
                      <Sparkles className="h-3 w-3 text-amber-500" /> {b}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-slate-100 p-5 text-sm text-slate-600">
              <strong>Mode Examen actif :</strong> L’aide contextuelle et les conseils pédagogiques sont désactivés.
              Vos actions sont enregistrées et verrouillées.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

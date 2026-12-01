import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  CalendarCheck,
  Clock,
  Compass,
  Globe,
  GraduationCap,
  LayoutDashboard,
  Map,
  Menu,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sliders,
  Terminal,
  Ticket,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { translations } from '../i18n/translations';
import { usePms } from '../store/PmsContext';
import type { ModuleId, PedagogicalMode, SeasonType, UserRole } from '../types/pms';

const NAV_ITEMS: { id: ModuleId; icon: React.FC<{ className?: string }> }[] = [
  { id: 'projects_hub', icon: Briefcase },
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'catalog', icon: Settings },
  { id: 'reservations', icon: CalendarCheck },
  { id: 'circuits', icon: Map },
  { id: 'tourism_info', icon: Globe },
  { id: 'ticketing', icon: Ticket },
  { id: 'gds', icon: Terminal },
  { id: 'reports', icon: BarChart3 },
  { id: 'curriculum', icon: GraduationCap },
  { id: 'admin_panel', icon: ShieldCheck },
];

export const Layout: React.FC<{ children: React.ReactNode; onGoHome?: () => void }> = ({
  children,
  onGoHome,
}) => {
  const {
    state,
    currentMember,
    activeStaff,
    setAuthModalOpen,
    setRole,
    setMode,
    setLanguage,
    setCurrencyDisplay,
    setActiveModule,
    advanceDay,
    toggleNightAudit,
    setSeason,
    resetSimulation,
  } = usePms();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = translations[state.language];
  const activeScenario = state.scenarios.find((s) => s.id === state.activeScenarioId) ?? state.scenarios[0];

  const handleReset = () => {
    if (window.confirm(t.resetConfirm)) {
      resetSimulation();
    }
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0F4C5C] text-white">
      {/* Logo (click to return to Landing Page) */}
      <button
        type="button"
        onClick={onGoHome}
        title="Retour à la page d’accueil"
        className="flex w-full items-center gap-3 px-5 py-5 border-b border-white/10 text-left hover:bg-white/5 transition"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-amber-400">
          <Compass className="h-6 w-6" />
        </div>
        <div>
          <div className="text-lg font-extrabold tracking-tight leading-none">{t.appTitle}</div>
          <div className="text-xs text-teal-200 mt-0.5">{t.appSubtitle}</div>
        </div>
      </button>

      {/* Role Switcher (No Admin escalation) */}
      <div className="px-4 pt-4">
        <div className="grid grid-cols-2 rounded-lg bg-black/20 p-1 text-xs font-semibold">
          {(['student', 'teacher'] as UserRole[]).map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`rounded-md py-1.5 transition ${
                state.role === r ? 'bg-white text-[#0F4C5C] shadow-sm' : 'text-teal-100 hover:text-white'
              }`}
            >
              {t.roles[r]}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Selector */}
      <div className="px-4 pt-3 pb-3 border-b border-white/10">
        <div className="flex items-center gap-1.5 text-xs font-medium text-teal-200 mb-2">
          <BookOpen className="h-3.5 w-3.5" />
          <span>{t.modes[state.mode]}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['learning', 'exercise', 'exam'] as PedagogicalMode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                state.mode === m
                  ? m === 'exam'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'bg-teal-700 text-white ring-1 ring-white/40'
                  : 'bg-black/20 text-teal-200 hover:bg-black/30'
              }`}
            >
              {t.modes[m].replace('Mode ', '')}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation (RBAC filtered for Admin and Staff) */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {NAV_ITEMS.filter(({ id }) => {
          if (id === 'admin_panel' && currentMember.role !== 'admin') return false;
          if (activeStaff && id !== 'projects_hub' && !activeStaff.allowedModules.includes(id)) return false;
          return true;
        }).map(({ id, icon: Icon }) => {
          const isActive = state.activeModule === id;
          const isCurriculum = id === 'curriculum';
          return (
            <React.Fragment key={id}>
              {isCurriculum && <div className="my-2 border-t border-white/10" />}
              <button
                onClick={() => {
                  setActiveModule(id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                  isActive
                    ? 'bg-white/15 text-white shadow-sm border-l-4 border-amber-400 pl-2'
                    : 'text-teal-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 opacity-90" />
                <span className="truncate">{t.modules[id]}</span>
              </button>
            </React.Fragment>
          );
        })}
      </nav>

      {/* Footer info + Member Account Switcher */}
      <div className="px-4 py-3 border-t border-white/10 text-[11px] text-teal-200/80 space-y-2">
        <button
          onClick={() => setAuthModalOpen(true)}
          className="flex w-full items-center gap-2 rounded-lg bg-white/10 px-2.5 py-2 text-left hover:bg-white/20 transition"
        >
          <UserCircle2 className="h-5 w-5 text-amber-400 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="font-bold text-white truncate">{currentMember.companyName}</div>
            <div className="text-[10px] text-teal-200 truncate">
              {currentMember.ownerName} · Changer / S’inscrire
            </div>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 no-print">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div className="w-64 h-full">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setMobileMenuOpen(false)}>
            <button
              aria-label="Fermer le menu"
              className="m-4 rounded-full bg-white p-2 text-slate-800 shadow"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Main area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white px-4 py-2.5 no-print">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Simulated Clock Pill */}
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
              <Clock className="h-3.5 w-3.5 text-[#0F4C5C]" />
              <span className="font-mono font-semibold">{state.clock.date}</span>
              <span>·</span>
              <span className="font-mono">{state.clock.time}</span>
              <span>·</span>
              <select
                value={state.clock.season}
                onChange={(e) => setSeason(e.target.value as SeasonType)}
                className="bg-transparent font-semibold text-amber-700 focus:outline-none cursor-pointer"
              >
                <option value="low">{t.seasons.low}</option>
                <option value="mid">{t.seasons.mid}</option>
                <option value="high">{t.seasons.high}</option>
              </select>
              <button
                onClick={advanceDay}
                title="Avancer d'un jour"
                className="ml-1 rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-[#0F4C5C] border border-slate-200 hover:bg-teal-50"
              >
                {t.dashboard.advanceDay}
              </button>
              <button
                onClick={toggleNightAudit}
                title="Simuler clôture de nuit"
                className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-amber-700 border border-slate-200 hover:bg-amber-50"
              >
                {t.dashboard.toggleNight}
              </button>
            </div>

            {/* Active Scenario Pill */}
            {activeScenario && (
              <button
                onClick={() => setActiveModule('curriculum')}
                className="hidden md:flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[#0F4C5C] transition"
              >
                <Users className="h-3.5 w-3.5 text-[#0F4C5C]" />
                <span className="font-semibold text-[#0F4C5C]">{activeScenario.code} :</span>
                <span className="max-w-[230px] truncate">
                  {state.language === 'fr' ? activeScenario.title : activeScenario.titleEn}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Currency toggle */}
            <div className="hidden sm:flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium">
              {(['BOTH', 'XOF', 'EUR'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrencyDisplay(c)}
                  className={`rounded-md px-2 py-1 transition ${
                    state.currencyDisplay === c ? 'bg-white text-[#0F4C5C] shadow-sm font-semibold' : 'text-slate-600'
                  }`}
                >
                  {c === 'BOTH' ? 'FCFA / €' : c === 'XOF' ? 'FCFA' : 'EUR'}
                </button>
              ))}
            </div>

            {/* Language toggle */}
            <button
              onClick={() => setLanguage(state.language === 'fr' ? 'en' : 'fr')}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Sliders className="h-3.5 w-3.5 text-slate-400" />
              <span className={state.language === 'fr' ? 'text-[#0F4C5C] underline' : 'text-slate-400'}>FR</span>
              <span className="text-slate-300">|</span>
              <span className={state.language === 'en' ? 'text-[#0F4C5C] underline' : 'text-slate-400'}>EN</span>
            </button>

            {/* Reset button */}
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.resetBtn}</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
};

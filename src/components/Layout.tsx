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
import type { CurrencyDisplay, ModuleId, PedagogicalMode, SeasonType, UserRole } from '../types/pms';
import { SUPPORTED_CURRENCIES } from '../utils/currency';

const NAV_ITEMS: { id: ModuleId; icon: React.FC<{ className?: string }> }[] = [
  { id: 'projects_hub', icon: Briefcase },
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'catalog', icon: Settings },
  { id: 'reservations', icon: CalendarCheck },
  { id: 'crm', icon: Users },
  { id: 'circuits', icon: Map },
  { id: 'tourism_info', icon: Globe },
  { id: 'ticketing', icon: Ticket },
  { id: 'gds', icon: Terminal },
  { id: 'reports', icon: BarChart3 },
  { id: 'staff_team', icon: Users },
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
    impersonateStaff,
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

  const logoUrl = `${import.meta.env.BASE_URL}logo-opentourismpms.jpg`;

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-white border-r border-slate-200 text-slate-800">
      {/* Logo (click to return to Landing Page) */}
      <button
        type="button"
        onClick={onGoHome}
        title="Retour à la page d’accueil"
        className="flex w-full items-center justify-center px-3 py-5 border-b border-slate-200 bg-white hover:bg-slate-50 transition"
      >
        <img src={logoUrl} alt="OpenTourismPMS" className="h-14 w-auto object-contain" />
      </button>

      {/* Role Switcher (No Admin escalation) */}
      <div className="px-4 pt-3">
        <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-xs font-semibold">
          {(['student', 'teacher'] as UserRole[]).map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`rounded-md py-1.5 transition ${
                state.role === r ? 'bg-white text-[#0891B2] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.roles[r]}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Selector */}
      <div className="px-4 pt-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-2">
          <BookOpen className="h-3.5 w-3.5 text-[#0891B2]" />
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
                    ? 'bg-[#F97316] text-white font-semibold'
                    : 'bg-[#0891B2] text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
          if (currentMember.employerId && (id === 'projects_hub' || id === 'staff_team')) return false;
          if (activeStaff && id !== 'projects_hub' && !activeStaff.allowedModules.includes(id)) return false;
          return true;
        }).map(({ id, icon: Icon }) => {
          const isActive = state.activeModule === id;
          const isCurriculum = id === 'curriculum';
          return (
            <React.Fragment key={id}>
              {isCurriculum && <div className="my-2 border-t border-slate-100" />}
              <button
                onClick={() => {
                  setActiveModule(id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                  isActive
                    ? 'bg-cyan-50 text-[#0891B2] font-bold border-l-4 border-[#F97316] pl-2'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#0891B2]' : 'text-slate-400'}`} />
                <span className="truncate">{t.modules[id]}</span>
              </button>
            </React.Fragment>
          );
        })}
      </nav>

      {/* Footer info + Member Account Switcher */}
      <div className="px-4 py-3 border-t border-slate-200 text-[11px] space-y-2 bg-slate-50/70">
        <button
          onClick={() => setAuthModalOpen(true)}
          className="flex w-full items-center gap-2 rounded-lg bg-white border border-slate-200 px-2.5 py-2 text-left hover:border-[#0891B2] transition"
        >
          <UserCircle2 className="h-5 w-5 text-[#F97316] shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="font-bold text-slate-900 truncate">{currentMember.companyName}</div>
            <div className="text-[10px] text-slate-500 truncate">
              {currentMember.ownerName} · Compte / Connexion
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
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white px-4 py-3.5 min-h-16 no-print">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Simulated Clock Pill */}
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
              <Clock className="h-3.5 w-3.5 text-[#0891B2]" />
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
                className="ml-1 rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-[#0891B2] border border-slate-200 hover:bg-teal-50"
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
                className="hidden md:flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[#0891B2] transition"
              >
                <Users className="h-3.5 w-3.5 text-[#0891B2]" />
                <span className="font-semibold text-[#0891B2]">{activeScenario.code} :</span>
                <span className="max-w-[230px] truncate">
                  {state.language === 'fr' ? activeScenario.title : activeScenario.titleEn}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Currency selector (10 currencies) */}
            <select
              value={state.currencyDisplay}
              onChange={(e) => setCurrencyDisplay(e.target.value as CurrencyDisplay)}
              aria-label="Devise d'affichage"
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-[#0891B2] focus:border-[#0891B2] focus:outline-none cursor-pointer"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>

            {/* Language toggle */}
            <button
              onClick={() => setLanguage(state.language === 'fr' ? 'en' : 'fr')}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Sliders className="h-3.5 w-3.5 text-slate-400" />
              <span className={state.language === 'fr' ? 'text-[#0891B2] underline' : 'text-slate-400'}>FR</span>
              <span className="text-slate-300">|</span>
              <span className={state.language === 'en' ? 'text-[#0891B2] underline' : 'text-slate-400'}>EN</span>
            </button>

            {/* Easy Return Button from Staff Test View */}
            {activeStaff && !currentMember.employerId && (
              <button
                onClick={() => impersonateStaff(null)}
                className="flex items-center gap-1.5 rounded-xl bg-[#F97316] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#ea580c] shadow-xs"
              >
                ← Revenir en vue Patron ({activeStaff.name})
              </button>
            )}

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

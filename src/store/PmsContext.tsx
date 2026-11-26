import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createInitialPmsState,
  initialMembers,
  initialMemberStats,
} from '../data/initialData';
import type {
  ActionLog,
  Circuit,
  CurrencyDisplay,
  Language,
  MemberAccount,
  MemberUsageStats,
  ModuleId,
  Organization,
  OrganizationType,
  PedagogicalMode,
  PmsState,
  Product,
  PromoCode,
  Reservation,
  ReservationStatus,
  Scenario,
  SeasonType,
  TicketSale,
  UserRole,
} from '../types/pms';
import { executeGdsCommand } from '../utils/gdsEngine';
import { hashPassword, parseSafeJson } from '../lib/security';
import {
  loadCloudConfig,
  pullStateFromSupabase,
  pushStateToSupabase,
  type SiteVisitEvent,
} from '../lib/supabaseSync';

const MEMBERS_KEY = 'opentourismpms_members_v1';
const STATS_KEY = 'opentourismpms_stats_v1';
const VISITS_KEY = 'opentourismpms_visits_v1';
const CURRENT_MEMBER_KEY = 'opentourismpms_current_member_v1';
const wsKey = (memberId: string) => `opentourismpms_ws_${memberId}_v1`;

export interface RegisterPayload {
  email: string;
  password: string;
  ownerName: string;
  companyName: string;
  companyType: OrganizationType;
  country: string;
  charterAccepted: boolean;
}

interface PmsContextValue {
  state: PmsState;
  members: MemberAccount[];
  currentMember: MemberAccount;
  memberStats: Record<string, MemberUsageStats>;
  siteVisits: SiteVisitEvent[];
  isAuthModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  loginMember: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerMember: (payload: RegisterPayload) => Promise<{ ok: boolean; error?: string }>;
  switchAccount: (memberId: string) => void;
  toggleMemberStatus: (memberId: string) => void;
  changeMemberRole: (memberId: string, role: 'member' | 'admin') => void;
  deleteMember: (memberId: string) => void;
  syncCloudNow: () => Promise<{ ok: boolean; message: string }>;
  setRole: (role: UserRole) => void;
  setMode: (mode: PedagogicalMode) => void;
  setLanguage: (lang: Language) => void;
  setCurrencyDisplay: (curr: CurrencyDisplay) => void;
  setActiveModule: (mod: ModuleId) => void;
  setActiveScenario: (scenarioId: string) => void;
  setStudentName: (name: string) => void;
  advanceDay: () => void;
  toggleNightAudit: () => void;
  setSeason: (season: SeasonType) => void;
  resetSimulation: () => void;
  importStateJson: (json: string) => boolean;
  updateOrganization: (org: Organization) => void;
  addProduct: (prod: Omit<Product, 'id' | 'bookedCount'>) => void;
  toggleProductActive: (id: string) => void;
  addPromoCode: (promo: PromoCode) => void;
  createReservation: (
    res: Omit<Reservation, 'id' | 'reference' | 'createdAt' | 'status' | 'voucherCode'>,
    forceWaitlist?: boolean
  ) => Reservation;
  updateReservationStatus: (id: string, status: ReservationStatus) => void;
  resolveReservationClaim: (id: string) => void;
  addCircuit: (circuit: Omit<Circuit, 'id'>) => void;
  updateCircuit: (circuit: Circuit) => void;
  sellTicket: (sale: Omit<TicketSale, 'id' | 'ticketNumber' | 'issuedAt' | 'checkedIn'>) => TicketSale;
  toggleTicketCheckIn: (id: string) => void;
  closeCashRegister: () => void;
  reopenCashRegister: () => void;
  runGdsCommand: (cmd: string) => void;
  clearGdsTerminal: () => void;
  completeScenario: (scenarioId: string, customScore?: number) => void;
  submitQuizScore: (level: number, scorePct: number) => void;
  addTeacherScenario: (scenario: Omit<Scenario, 'id'>) => void;
  injectIncident: (type: 'overbooking' | 'claim' | 'pos_discrepancy') => void;
  logAction: (action: string, details: string, isError?: boolean, errorFeedback?: string) => void;
}

const PmsContext = createContext<PmsContextValue | null>(null);

function loadWorkspace(member: MemberAccount): PmsState {
  try {
    const raw = localStorage.getItem(wsKey(member.id));
    if (raw) {
      const parsed = JSON.parse(raw) as PmsState;
      if (parsed.organization && parsed.products) return parsed;
    }
  } catch {
    // ignore
  }
  const fresh = createInitialPmsState(member.companyName, member.companyType, member.country);
  if (member.role === 'admin') {
    fresh.role = 'admin';
  }
  fresh.studentName = member.ownerName;
  return fresh;
}

export const PmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [members, setMembers] = useState<MemberAccount[]>(() => {
    try {
      const raw = localStorage.getItem(MEMBERS_KEY);
      if (raw) return JSON.parse(raw) as MemberAccount[];
    } catch {
      // ignore
    }
    return initialMembers;
  });

  const [currentMemberId, setCurrentMemberId] = useState<string>(() => {
    return localStorage.getItem(CURRENT_MEMBER_KEY) ?? initialMembers[1].id; // Default to Demo Member 1
  });

  const currentMember = members.find((m) => m.id === currentMemberId) ?? members[0];

  const [state, setState] = useState<PmsState>(() => loadWorkspace(currentMember));

  const [memberStats, setMemberStats] = useState<Record<string, MemberUsageStats>>(() => {
    try {
      const raw = localStorage.getItem(STATS_KEY);
      if (raw) return JSON.parse(raw) as Record<string, MemberUsageStats>;
    } catch {
      // ignore
    }
    return initialMemberStats;
  });

  const [siteVisits, setSiteVisits] = useState<SiteVisitEvent[]>(() => {
    try {
      const raw = localStorage.getItem(VISITS_KEY);
      if (raw) return JSON.parse(raw) as SiteVisitEvent[];
    } catch {
      // ignore
    }
    return [
      { id: 'v-1', memberId: 'mem-demo-1', timestamp: '2026-11-25 08:10', device: 'desktop' },
      { id: 'v-2', memberId: 'mem-demo-2', timestamp: '2026-11-25 09:00', device: 'mobile' },
      { id: 'v-3', memberId: 'mem-admin', timestamp: '2026-11-26 10:15', device: 'desktop' },
    ];
  });

  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [lastAvailFlights, setLastAvailFlights] = useState(state.gdsFlights);

  // Record a site visit on initial load
  useEffect(() => {
    const w = window.innerWidth;
    const device: SiteVisitEvent['device'] = w < 640 ? 'mobile' : w < 1024 ? 'tablet' : 'desktop';
    setSiteVisits((prev) => [
      ...prev.slice(-199),
      {
        id: `v-${Date.now()}`,
        memberId: currentMember.id,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        device,
      },
    ]);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(VISITS_KEY, JSON.stringify(siteVisits));
    } catch {
      // ignore
    }
  }, [siteVisits]);

  // Persist members, stats, currentMemberId, and active workspace
  useEffect(() => {
    try {
      localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
    } catch {
      // ignore
    }
  }, [members]);

  useEffect(() => {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(memberStats));
    } catch {
      // ignore
    }
  }, [memberStats]);

  useEffect(() => {
    localStorage.setItem(CURRENT_MEMBER_KEY, currentMember.id);
  }, [currentMember.id]);

  useEffect(() => {
    try {
      localStorage.setItem(wsKey(currentMember.id), JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state, currentMember.id]);

  // Sync live metrics from current workspace into memberStats for Admin reporting
  useEffect(() => {
    const roomsBookedCount = state.products
      .filter((p) => p.category === 'accommodation')
      .reduce((s, p) => s + p.bookedCount, 0);
    const itemsSoldCount =
      state.products.reduce((s, p) => s + p.bookedCount, 0) +
      state.tickets.reduce((s, t) => s + t.quantity, 0);
    const totalRevenueEur =
      state.reservations
        .filter((r) => r.status === 'paid' || r.status === 'confirmed')
        .reduce((s, r) => s + r.totalEur, 0) +
      state.tickets.reduce((s, t) => s + t.totalEur, 0);

    setMemberStats((prev) => {
      const existing = prev[currentMember.id] ?? {
        memberId: currentMember.id,
        roomsBookedCount: 0,
        itemsSoldCount: 0,
        totalRevenueEur: 0,
        reservationsCount: 0,
        ticketsCount: 0,
        pnrsCount: 0,
        moduleUsageCounts: {},
      };
      return {
        ...prev,
        [currentMember.id]: {
          ...existing,
          roomsBookedCount,
          itemsSoldCount,
          totalRevenueEur: Math.round(totalRevenueEur * 100) / 100,
          reservationsCount: state.reservations.length,
          ticketsCount: state.tickets.length,
          pnrsCount: state.pnrs.length,
        },
      };
    });
  }, [
    currentMember.id,
    state.products,
    state.reservations,
    state.tickets,
    state.pnrs.length,
  ]);

  const trackModuleVisit = (mod: ModuleId) => {
    setMemberStats((prev) => {
      const existing = prev[currentMember.id] ?? {
        memberId: currentMember.id,
        roomsBookedCount: 0,
        itemsSoldCount: 0,
        totalRevenueEur: 0,
        reservationsCount: 0,
        ticketsCount: 0,
        pnrsCount: 0,
        moduleUsageCounts: {},
      };
      return {
        ...prev,
        [currentMember.id]: {
          ...existing,
          moduleUsageCounts: {
            ...existing.moduleUsageCounts,
            [mod]: (existing.moduleUsageCounts[mod] ?? 0) + 1,
          },
        },
      };
    });
    setMembers((prev) =>
      prev.map((m) =>
        m.id === currentMember.id ? { ...m, lastActiveAt: `${state.clock.date} ${state.clock.time}` } : m
      )
    );
  };

  const switchAccount = (memberId: string) => {
    const target = members.find((m) => m.id === memberId);
    if (!target) return;
    if (target.status === 'suspended') {
      alert('Ce compte membre est suspendu par l’administrateur.');
      return;
    }
    setCurrentMemberId(target.id);
    setState(loadWorkspace(target));
    setAuthModalOpen(false);
  };

  const loginMember = async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    const found = members.find((m) => m.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      return { ok: false, error: 'Email ou mot de passe incorrect.' };
    }
    const hashed = await hashPassword(email, password);
    const matches = found.password === password || found.password === hashed;
    if (!matches) {
      return { ok: false, error: 'Email ou mot de passe incorrect.' };
    }
    if (found.status === 'suspended') {
      return { ok: false, error: 'Compte suspendu. Contactez l’administrateur.' };
    }
    switchAccount(found.id);
    return { ok: true };
  };

  const registerMember = async (payload: RegisterPayload): Promise<{ ok: boolean; error?: string }> => {
    if (!payload.charterAccepted) {
      return { ok: false, error: 'Vous devez accepter la Charte de partage des statistiques pour créer un compte.' };
    }
    if (members.some((m) => m.email.toLowerCase() === payload.email.trim().toLowerCase())) {
      return { ok: false, error: 'Un compte existe déjà avec cet email.' };
    }
    const now = new Date().toISOString().slice(0, 10);
    const passwordHash = await hashPassword(payload.email, payload.password);
    const newMember: MemberAccount = {
      id: `mem-${Date.now()}`,
      email: payload.email.trim(),
      password: passwordHash,
      ownerName: payload.ownerName.trim(),
      companyName: payload.companyName.trim(),
      companyType: payload.companyType,
      country: payload.country.trim() || 'Bénin',
      role: 'member',
      status: 'active',
      charterAccepted: true,
      charterAcceptedAt: now,
      createdAt: now,
      lastActiveAt: now,
    };
    const newWs = createInitialPmsState(newMember.companyName, newMember.companyType, newMember.country);
    newWs.studentName = newMember.ownerName;
    localStorage.setItem(wsKey(newMember.id), JSON.stringify(newWs));

    const updatedMembers = [...members, newMember];
    setMembers(updatedMembers);
    setCurrentMemberId(newMember.id);
    setState(newWs);
    setAuthModalOpen(false);

    const cfg = loadCloudConfig();
    if (cfg.enabled) {
      void pushStateToSupabase(cfg, updatedMembers, memberStats, siteVisits);
    }
    return { ok: true };
  };

  const toggleMemberStatus = (memberId: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId && m.role !== 'admin'
          ? { ...m, status: m.status === 'active' ? 'suspended' : 'active' }
          : m
      )
    );
  };

  const changeMemberRole = (memberId: string, role: 'member' | 'admin') => {
    setMembers((prev) => prev.map((m) => (m.id === memberId ? { ...m, role } : m)));
  };

  const syncCloudNow = async (): Promise<{ ok: boolean; message: string }> => {
    const cfg = loadCloudConfig();
    if (!cfg.enabled || !cfg.supabaseUrl || !cfg.supabaseAnonKey) {
      return { ok: false, message: 'Configurez et activez Supabase d’abord.' };
    }
    const pulled = await pullStateFromSupabase(cfg);
    let mergedMembers = members;
    let mergedStats = memberStats;
    let mergedVisits = siteVisits;
    if (pulled) {
      const byId = new Map<string, MemberAccount>();
      pulled.members.forEach((m) => byId.set(m.id, m));
      members.forEach((m) => byId.set(m.id, m));
      mergedMembers = Array.from(byId.values());
      mergedStats = { ...pulled.member_stats, ...memberStats };
      const vIds = new Set(siteVisits.map((v) => v.id));
      mergedVisits = [...siteVisits, ...pulled.site_visits.filter((v) => !vIds.has(v.id))].slice(-250);
      setMembers(mergedMembers);
      setMemberStats(mergedStats);
      setSiteVisits(mergedVisits);
    }
    const pushed = await pushStateToSupabase(cfg, mergedMembers, mergedStats, mergedVisits);
    return pushed
      ? { ok: true, message: `Synchronisé avec Supabase (${mergedMembers.length} membres).` }
      : { ok: false, message: 'Échec d’envoi vers Supabase (vérifiez URL, clé Anon et table SQL).' };
  };

  const deleteMember = (memberId: string) => {
    const target = members.find((m) => m.id === memberId);
    if (!target || target.role === 'admin') return;
    localStorage.removeItem(wsKey(memberId));
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
    if (currentMember.id === memberId) {
      switchAccount('mem-admin');
    }
  };

  const makeLog = (
    prev: PmsState,
    action: string,
    details: string,
    isError = false,
    errorFeedback?: string
  ): ActionLog => ({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: `${prev.clock.date} ${prev.clock.time}`,
    role: prev.role,
    mode: prev.mode,
    module: prev.activeModule,
    action,
    details,
    isError,
    errorFeedback,
  });

  const logAction = (action: string, details: string, isError = false, errorFeedback?: string) => {
    setState((prev) => ({
      ...prev,
      logs: [makeLog(prev, action, details, isError, errorFeedback), ...prev.logs].slice(0, 120),
    }));
  };

  const setRole = (role: UserRole) => setState((prev) => ({ ...prev, role }));
  const setMode = (mode: PedagogicalMode) => setState((prev) => ({ ...prev, mode }));
  const setLanguage = (language: Language) => setState((prev) => ({ ...prev, language }));
  const setCurrencyDisplay = (currencyDisplay: CurrencyDisplay) => setState((prev) => ({ ...prev, currencyDisplay }));
  const setActiveModule = (activeModule: ModuleId) => {
    trackModuleVisit(activeModule);
    setState((prev) => ({ ...prev, activeModule }));
  };
  const setActiveScenario = (activeScenarioId: string) => setState((prev) => ({ ...prev, activeScenarioId }));
  const setStudentName = (studentName: string) => setState((prev) => ({ ...prev, studentName }));

  const advanceDay = () => {
    setState((prev) => {
      const d = new Date(prev.clock.date + 'T12:00:00');
      d.setDate(d.getDate() + 1);
      const nextDate = d.toISOString().slice(0, 10);
      return {
        ...prev,
        clock: { ...prev.clock, date: nextDate, time: '08:30' },
        logs: [makeLog(prev, 'Avancement horloge', `Nouvelle journée : ${nextDate}`), ...prev.logs],
      };
    });
  };

  const toggleNightAudit = () => {
    setState((prev) => {
      const isNight = prev.clock.time >= '20:00';
      const nextTime = isNight ? '08:30' : '22:00';
      const d = new Date(prev.clock.date + 'T12:00:00');
      if (isNight) d.setDate(d.getDate() + 1);
      const nextDate = d.toISOString().slice(0, 10);
      return {
        ...prev,
        clock: { ...prev.clock, date: nextDate, time: nextTime },
        logs: [
          makeLog(prev, isNight ? 'Ouverture matin' : 'Clôture de nuit', `${nextDate} ${nextTime}`),
          ...prev.logs,
        ],
      };
    });
  };

  const setSeason = (season: SeasonType) =>
    setState((prev) => ({
      ...prev,
      clock: { ...prev.clock, season },
      logs: [makeLog(prev, 'Changement de saison', `Saison active : ${season}`), ...prev.logs],
    }));

  const resetSimulation = () => {
    const fresh = createInitialPmsState(
      currentMember.companyName,
      currentMember.companyType,
      currentMember.country
    );
    fresh.studentName = currentMember.ownerName;
    if (currentMember.role === 'admin') fresh.role = 'admin';
    setState(fresh);
    localStorage.setItem(wsKey(currentMember.id), JSON.stringify(fresh));
  };

  const importStateJson = (json: string): boolean => {
    const parsed = parseSafeJson<PmsState>(json);
    if (!parsed || !parsed.products || !parsed.scenarios) return false;
    setState(parsed);
    return true;
  };

  const updateOrganization = (organization: Organization) =>
    setState((prev) => ({
      ...prev,
      organization,
      logs: [makeLog(prev, 'Paramétrage organisation / facturation', organization.name), ...prev.logs],
    }));

  const addProduct = (prod: Omit<Product, 'id' | 'bookedCount'>) =>
    setState((prev) => {
      const newProd: Product = { ...prod, id: `prod-${Date.now()}`, bookedCount: 0 };
      return {
        ...prev,
        products: [newProd, ...prev.products],
        logs: [makeLog(prev, 'Ajout produit catalogue', `${newProd.code} - ${newProd.name}`), ...prev.logs],
      };
    });

  const toggleProductActive = (id: string) =>
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, active: !p.active } : p)),
    }));

  const addPromoCode = (promo: PromoCode) =>
    setState((prev) => ({
      ...prev,
      promoCodes: [promo, ...prev.promoCodes.filter((p) => p.code !== promo.code)],
      logs: [makeLog(prev, 'Ajout code promo', `${promo.code} (-${promo.discountPct}%)`), ...prev.logs],
    }));

  const createReservation = (
    res: Omit<Reservation, 'id' | 'reference' | 'createdAt' | 'status' | 'voucherCode'>,
    forceWaitlist = false
  ): Reservation => {
    const pax = res.adults + res.children;
    const prod = state.products.find((p) => p.id === res.productId);
    const overCap = prod ? prod.bookedCount + pax > prod.capacity : false;
    const status: ReservationStatus = forceWaitlist || overCap ? 'waitlist' : 'confirmed';

    const created: Reservation = {
      ...res,
      id: `res-${Date.now()}`,
      reference: `RES-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      status,
      voucherCode: status === 'confirmed' ? `VCH-${Math.floor(1000 + Math.random() * 8999)}` : undefined,
      createdAt: state.clock.date,
    };

    setState((prev) => ({
      ...prev,
      reservations: [created, ...prev.reservations],
      products: prev.products.map((p) =>
        p.id === res.productId && status !== 'waitlist' ? { ...p, bookedCount: p.bookedCount + pax } : p
      ),
      logs: [
        makeLog(
          prev,
          `Nouvelle réservation (${status})`,
          `${created.reference} — ${created.clientName} (${pax} pax)`,
          overCap,
          overCap ? 'Capacité dépassée : dossier basculé automatiquement en liste d’attente.' : undefined
        ),
        ...prev.logs,
      ],
    }));

    return created;
  };

  const updateReservationStatus = (id: string, status: ReservationStatus) =>
    setState((prev) => {
      const target = prev.reservations.find((r) => r.id === id);
      const voucherCode =
        status === 'paid' && !target?.voucherCode
          ? `VCH-${Math.floor(1000 + Math.random() * 8999)}`
          : target?.voucherCode;
      let invoiceNumber = target?.invoiceNumber;
      let nextInv = prev.organization.billing.nextInvoiceNumber;

      if (status === 'paid' && !invoiceNumber && prev.organization.billing.autoIssueInvoiceOnPay) {
        invoiceNumber = `${prev.organization.billing.invoicePrefix}${String(nextInv).padStart(4, '0')}`;
        nextInv += 1;
      }

      return {
        ...prev,
        organization: {
          ...prev.organization,
          billing: { ...prev.organization.billing, nextInvoiceNumber: nextInv },
        },
        reservations: prev.reservations.map((r) =>
          r.id === id ? { ...r, status, voucherCode, invoiceNumber } : r
        ),
        cashRegister:
          status === 'refunded' && target
            ? { ...prev.cashRegister, refundsEur: prev.cashRegister.refundsEur + target.totalEur }
            : prev.cashRegister,
        logs: [makeLog(prev, 'Statut réservation', `${target?.reference ?? id} → ${status}`), ...prev.logs],
      };
    });

  const resolveReservationClaim = (id: string) =>
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) => (r.id === id ? { ...r, claimStatus: 'resolved' } : r)),
      logs: [makeLog(prev, 'Réclamation résolue', `Dossier ${id}`), ...prev.logs],
    }));

  const addCircuit = (circuit: Omit<Circuit, 'id'>) =>
    setState((prev) => {
      const created: Circuit = { ...circuit, id: `cir-${Date.now()}` };
      return {
        ...prev,
        circuits: [created, ...prev.circuits],
        logs: [makeLog(prev, 'Création circuit', `${created.code} — ${created.name}`), ...prev.logs],
      };
    });

  const updateCircuit = (circuit: Circuit) =>
    setState((prev) => ({
      ...prev,
      circuits: prev.circuits.map((c) => (c.id === circuit.id ? circuit : c)),
      logs: [makeLog(prev, 'Mise à jour circuit', `${circuit.code} (${circuit.participants} pax)`), ...prev.logs],
    }));

  const sellTicket = (sale: Omit<TicketSale, 'id' | 'ticketNumber' | 'issuedAt' | 'checkedIn'>): TicketSale => {
    const created: TicketSale = {
      ...sale,
      id: `tkt-${Date.now()}`,
      ticketNumber: `TKT-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      issuedAt: `${state.clock.date} ${state.clock.time}`,
      checkedIn: false,
    };

    setState((prev) => {
      const cr = { ...prev.cashRegister };
      if (sale.paymentMethod === 'cash') cr.cashCollectedEur += sale.totalEur;
      if (sale.paymentMethod === 'card') cr.cardCollectedEur += sale.totalEur;
      if (sale.paymentMethod === 'mobile_money') cr.mobileMoneyCollectedEur += sale.totalEur;

      return {
        ...prev,
        tickets: [created, ...prev.tickets],
        cashRegister: cr,
        logs: [
          makeLog(prev, 'Vente billet', `${created.ticketNumber} (${sale.quantity}x ${sale.eventName})`),
          ...prev.logs,
        ],
      };
    });
    return created;
  };

  const toggleTicketCheckIn = (id: string) =>
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => (t.id === id ? { ...t, checkedIn: !t.checkedIn } : t)),
      logs: [makeLog(prev, 'Contrôle d’accès QR', `Billet ${id}`), ...prev.logs],
    }));

  const closeCashRegister = () =>
    setState((prev) => ({
      ...prev,
      cashRegister: {
        ...prev.cashRegister,
        status: 'closed',
        closedAt: `${prev.clock.date} ${prev.clock.time}`,
      },
      logs: [makeLog(prev, 'Clôture de caisse', prev.cashRegister.id), ...prev.logs],
    }));

  const reopenCashRegister = () =>
    setState((prev) => ({
      ...prev,
      cashRegister: {
        ...prev.cashRegister,
        id: `CASH-${prev.clock.date}-${Math.floor(10 + Math.random() * 89)}`,
        openedAt: `${prev.clock.date} ${prev.clock.time}`,
        closedAt: undefined,
        cashCollectedEur: 0,
        cardCollectedEur: 0,
        mobileMoneyCollectedEur: 0,
        refundsEur: 0,
        status: 'open',
      },
      logs: [makeLog(prev, 'Ouverture de caisse', prev.clock.date), ...prev.logs],
    }));

  const runGdsCommand = (cmd: string) => {
    const result = executeGdsCommand(cmd, {
      flights: state.gdsFlights,
      hotels: state.gdsHotels,
      cars: state.gdsCars,
      pnrs: state.pnrs,
      activePnrLocator: state.activePnrLocator,
      lastAvailabilityFlights: lastAvailFlights,
    });

    if (result.newLastAvailabilityFlights) {
      setLastAvailFlights(result.newLastAvailabilityFlights);
    }

    setState((prev) => {
      const inputLine = { id: `in-${Date.now()}`, type: 'input' as const, text: cmd.toUpperCase() };
      const outLines = result.outputLines.map((l, i) => ({
        id: `out-${Date.now()}-${i}`,
        type: l.type,
        text: l.text,
      }));
      const hasError = result.outputLines.some((l) => l.type === 'error');
      return {
        ...prev,
        pnrs: result.updatedPnrs ?? prev.pnrs,
        activePnrLocator:
          result.newActivePnrLocator !== undefined ? result.newActivePnrLocator : prev.activePnrLocator,
        terminalHistory: [...prev.terminalHistory, inputLine, ...outLines].slice(-80),
        logs: [makeLog(prev, 'Commande GDS', cmd.toUpperCase(), hasError, result.errorHint), ...prev.logs].slice(
          0,
          120
        ),
      };
    });
  };

  const clearGdsTerminal = () =>
    setState((prev) => ({
      ...prev,
      terminalHistory: [{ id: `clr-${Date.now()}`, type: 'output', text: 'TERMINAL RÉINITIALISÉ. TAPEZ HELP.' }],
    }));

  const completeScenario = (scenarioId: string, customScore?: number) =>
    setState((prev) => {
      const sc = prev.scenarios.find((s) => s.id === scenarioId);
      if (!sc) return prev;
      const already = prev.completedScenarioIds.includes(scenarioId);
      const earned = customScore ?? sc.maxPoints;
      const newBadges = [...prev.badges];
      if (!already && prev.completedScenarioIds.length + 1 >= 5 && !newBadges.includes('Opérateur Confirmé')) {
        newBadges.push('Opérateur Confirmé');
      }
      if (!already && sc.category === 'gds' && !newBadges.includes('Spécialiste GDS')) {
        newBadges.push('Spécialiste GDS');
      }
      const evalEntry = {
        id: `eval-${Date.now()}`,
        studentName: prev.studentName,
        cohort: prev.organization.cohort,
        scenarioId: sc.id,
        scenarioTitle: sc.title,
        mode: prev.mode,
        score: earned,
        maxScore: sc.maxPoints,
        completedAt: `${prev.clock.date} ${prev.clock.time}`,
        locked: prev.mode === 'exam',
      };
      return {
        ...prev,
        completedScenarioIds: already ? prev.completedScenarioIds : [...prev.completedScenarioIds, scenarioId],
        points: already ? prev.points : prev.points + earned,
        badges: newBadges,
        evaluations: [evalEntry, ...prev.evaluations],
        logs: [makeLog(prev, 'Scénario validé', `${sc.code} (+${earned} pts)`), ...prev.logs],
      };
    });

  const submitQuizScore = (level: number, scorePct: number) =>
    setState((prev) => ({
      ...prev,
      quizScores: { ...prev.quizScores, [level]: Math.max(prev.quizScores[level] ?? 0, scorePct) },
      points: prev.points + (scorePct >= 70 ? 50 : 10),
      logs: [makeLog(prev, `Quiz Niveau ${level}`, `Score : ${scorePct}%`), ...prev.logs],
    }));

  const addTeacherScenario = (scenario: Omit<Scenario, 'id'>) =>
    setState((prev) => {
      const created: Scenario = { ...scenario, id: `sc-${Date.now()}` };
      return {
        ...prev,
        scenarios: [created, ...prev.scenarios],
        activeScenarioId: created.id,
        logs: [makeLog(prev, 'Création scénario enseignant', `${created.code} — ${created.title}`), ...prev.logs],
      };
    });

  const injectIncident = (type: 'overbooking' | 'claim' | 'pos_discrepancy') =>
    setState((prev) => {
      if (type === 'overbooking') {
        const res: Reservation = {
          id: `res-inc-${Date.now()}`,
          reference: `INC-${Math.floor(100 + Math.random() * 899)}`,
          productId: 'prod-2',
          productName: 'Visite Palais Royaux d’Abomey (UNESCO)',
          clientName: 'Délégation VIP Lagos (Incident)',
          clientEmail: 'vip@lagos-chamber.ng',
          clientPhone: '+234 800 555 0199',
          clientSegment: 'group',
          isAnglophone: true,
          date: prev.clock.date,
          timeSlot: '10:00',
          adults: 8,
          children: 0,
          specialRequests: 'Urgent group arrival — site already full (20/20)!',
          claimNote: 'Surbooking détecté sur Palais d’Abomey : proposer un créneau ou un transfert.',
          claimStatus: 'open',
          subtotalEur: 351.9,
          taxEur: 63.34,
          totalEur: 415.24,
          status: 'waitlist',
          createdAt: prev.clock.date,
        };
        return {
          ...prev,
          reservations: [res, ...prev.reservations],
          logs: [makeLog(prev, 'Incident injecté (Prof)', 'Surbooking VIP anglophone sur Abomey', true), ...prev.logs],
        };
      }
      if (type === 'claim') {
        return {
          ...prev,
          reservations: prev.reservations.map((r, i) =>
            i === 0
              ? {
                  ...r,
                  claimStatus: 'open',
                  claimNote: 'Incident injecté : le client signale une erreur de tarif résident sur son reçu.',
                }
              : r
          ),
          logs: [makeLog(prev, 'Incident injecté (Prof)', 'Réclamation tarifaire ouverte', true), ...prev.logs],
        };
      }
      return {
        ...prev,
        cashRegister: { ...prev.cashRegister, refundsEur: prev.cashRegister.refundsEur + 45 },
        logs: [makeLog(prev, 'Incident injecté (Prof)', 'Écart de caisse simulé (-45 €)', true), ...prev.logs],
      };
    });

  return (
    <PmsContext.Provider
      value={{
        state,
        members,
        currentMember,
        memberStats,
        siteVisits,
        isAuthModalOpen,
        setAuthModalOpen,
        loginMember,
        registerMember,
        switchAccount,
        toggleMemberStatus,
        changeMemberRole,
        deleteMember,
        syncCloudNow,
        setRole,
        setMode,
        setLanguage,
        setCurrencyDisplay,
        setActiveModule,
        setActiveScenario,
        setStudentName,
        advanceDay,
        toggleNightAudit,
        setSeason,
        resetSimulation,
        importStateJson,
        updateOrganization,
        addProduct,
        toggleProductActive,
        addPromoCode,
        createReservation,
        updateReservationStatus,
        resolveReservationClaim,
        addCircuit,
        updateCircuit,
        sellTicket,
        toggleTicketCheckIn,
        closeCashRegister,
        reopenCashRegister,
        runGdsCommand,
        clearGdsTerminal,
        completeScenario,
        submitQuizScore,
        addTeacherScenario,
        injectIncident,
        logAction,
      }}
    >
      {children}
    </PmsContext.Provider>
  );
};

export function usePms(): PmsContextValue {
  const ctx = useContext(PmsContext);
  if (!ctx) throw new Error('usePms must be used inside PmsProvider');
  return ctx;
}

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createInitialPmsState,
  initialMembers,
  initialMemberStats,
} from '../data/initialData';
import { hashPassword, parseSafeJson, validatePasswordStrength } from '../lib/security';
import {
  loadCloudConfig,
  pullStateFromSupabase,
  pushStateToSupabase,
  type SiteVisitEvent,
} from '../lib/supabaseSync';
import type {
  ActionLog,
  Circuit,
  CrmClient,
  CurrencyDisplay,
  DestinationSite,
  Language,
  MemberAccount,
  MemberUsageStats,
  ModuleId,
  Organization,
  OrganizationType,
  PedagogicalMode,
  PmsState,
  Product,
  ProjectMeta,
  PromoCampaign,
  PromoCode,
  Reservation,
  ReservationStatus,
  Scenario,
  SeasonType,
  StaffMember,
  TicketCategoryConfig,
  TicketSale,
  UserRole,
} from '../types/pms';
import { executeGdsCommand } from '../utils/gdsEngine';

const MEMBERS_KEY = 'opentourismpms_members_v3';
const STATS_KEY = 'opentourismpms_stats_v2';
const VISITS_KEY = 'opentourismpms_visits_v2';
const CURRENT_MEMBER_KEY = 'opentourismpms_current_member_v2';
const projectsListKey = (memberId: string) => `opentourismpms_projects_${memberId}_v2`;
const activeProjectKey = (memberId: string) => `opentourismpms_active_proj_${memberId}_v2`;
const projectWsKey = (memberId: string, projectId: string) => `opentourismpms_proj_${memberId}_${projectId}_v3`;

export interface RegisterPayload {
  email: string;
  password: string;
  ownerName: string;
  companyName: string;
  companyType: OrganizationType;
  country: string;
  city?: string;
  charterAccepted: boolean;
}

interface PmsContextValue {
  state: PmsState;
  members: MemberAccount[];
  currentMember: MemberAccount;
  isAuthenticated: boolean;
  projects: ProjectMeta[];
  activeProjectId: string;
  activeStaff: StaffMember | null;
  memberStats: Record<string, MemberUsageStats>;
  siteVisits: SiteVisitEvent[];
  isAuthModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  loginMember: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerMember: (payload: RegisterPayload) => Promise<{ ok: boolean; error?: string }>;
  logoutMember: () => void;
  createProject: (name: string, type: OrganizationType, city: string, country: string, currency?: CurrencyDisplay) => void;
  selectProject: (projectId: string) => void;
  deleteProject: (projectId: string) => void;
  addStaffMember: (staff: Omit<StaffMember, 'id' | 'addedAt'>) => void;
  createStaffAccount: (payload: {
    name: string;
    email: string;
    password?: string;
    jobTitle: string;
    allowedModules: ModuleId[];
  }) => Promise<{ ok: boolean; error?: string; inviteToken?: string }>;
  acceptStaffInvite: (email: string, inviteToken: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  updateStaffPermissions: (staffId: string, allowedModules: ModuleId[]) => void;
  toggleStaffActive: (staffId: string) => void;
  removeStaffMember: (staffId: string) => void;
  impersonateStaff: (staffId: string | null) => void;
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
  updateProduct: (prod: Product) => void;
  updateProductFill: (productId: string, bookedCount: number, capacity?: number) => void;
  deleteProduct: (id: string) => void;
  toggleProductActive: (id: string) => void;
  addPromoCode: (promo: PromoCode) => void;
  updateTicketCategories: (cats: TicketCategoryConfig[]) => void;
  updateReservationSlots: (slots: string[]) => void;
  addCrmClient: (client: Omit<CrmClient, 'id' | 'createdAt' | 'bookingsCount' | 'totalSpentEur'>) => void;
  updateCrmClient: (client: CrmClient) => void;
  deleteCrmClient: (id: string) => void;
  sendPromoCampaign: (campaign: Omit<PromoCampaign, 'id' | 'sentAt'>) => void;
  createReservation: (
    res: Omit<Reservation, 'id' | 'reference' | 'createdAt' | 'status' | 'voucherCode'>,
    forceWaitlist?: boolean
  ) => Reservation;
  updateReservationStatus: (id: string, status: ReservationStatus) => void;
  updateReservationDetails: (
    id: string,
    updates: { productId?: string; date?: string; timeSlot?: string; adults?: number; children?: number }
  ) => void;
  resolveReservationClaim: (id: string) => void;
  addCircuit: (circuit: Omit<Circuit, 'id'>) => void;
  updateCircuit: (circuit: Circuit) => void;
  deleteCircuit: (id: string) => void;
  addDestination: (site: Omit<DestinationSite, 'id'>) => void;
  updateDestination: (site: DestinationSite) => void;
  deleteDestination: (id: string) => void;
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

function ensureMemberProjects(member: MemberAccount, allMembers: MemberAccount[]): { projects: ProjectMeta[]; activeId: string; ownerId: string } {
  const ownerId = member.employerId ?? member.id;
  const ownerMember = allMembers.find((m) => m.id === ownerId) ?? member;
  try {
    const raw = localStorage.getItem(projectsListKey(ownerId));
    if (raw) {
      const list = JSON.parse(raw) as ProjectMeta[];
      if (Array.isArray(list) && list.length > 0) {
        if (member.employerProjectId && list.some((p) => p.id === member.employerProjectId)) {
          return { projects: list, activeId: member.employerProjectId, ownerId };
        }
        const savedActive = localStorage.getItem(activeProjectKey(ownerId));
        const activeId = list.some((p) => p.id === savedActive) ? savedActive! : list[0].id;
        return { projects: list, activeId, ownerId };
      }
    }
  } catch {
    // ignore
  }
  const defaultProj: ProjectMeta = {
    id: `proj-${ownerId}-1`,
    name: ownerMember.companyName,
    type: ownerMember.companyType,
    city: 'Ville principale',
    country: ownerMember.country,
    createdAt: ownerMember.createdAt,
    staff: [],
  };
  localStorage.setItem(projectsListKey(ownerId), JSON.stringify([defaultProj]));
  localStorage.setItem(activeProjectKey(ownerId), defaultProj.id);
  return { projects: [defaultProj], activeId: defaultProj.id, ownerId };
}

function loadProjectWorkspace(member: MemberAccount, project: ProjectMeta, ownerId: string): PmsState {
  try {
    const raw = localStorage.getItem(projectWsKey(ownerId, project.id));
    if (raw) {
      const parsed = JSON.parse(raw) as PmsState;
      if (parsed.organization && parsed.products) {
        if (member.employerId) {
          const staffRec = (project.staff ?? parsed.staff ?? []).find(
            (s) => s.email.toLowerCase() === member.email.toLowerCase()
          );
          if (staffRec && staffRec.allowedModules.length > 0 && !staffRec.allowedModules.includes(parsed.activeModule)) {
            parsed.activeModule = staffRec.allowedModules[0];
          }
        }
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  const fresh = createInitialPmsState(project.name, project.type, project.country, project.city);
  fresh.studentName = member.ownerName;
  fresh.staff = project.staff ?? [];
  if (member.role === 'admin') {
    fresh.role = 'admin';
    fresh.activeModule = 'admin_panel';
  }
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
    const saved = localStorage.getItem(CURRENT_MEMBER_KEY);
    return saved ?? 'mem-demo-1';
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return Boolean(localStorage.getItem(CURRENT_MEMBER_KEY));
  });

  const currentMember = members.find((m) => m.id === currentMemberId) ?? members.find((m) => m.role !== 'admin') ?? members[0];

  const initialProjInfo = ensureMemberProjects(currentMember, members);
  const [projects, setProjects] = useState<ProjectMeta[]>(initialProjInfo.projects);
  const [activeProjectId, setActiveProjectId] = useState<string>(initialProjInfo.activeId);
  const [activeStaffId, setActiveStaffId] = useState<string | null>(null);

  const workspaceOwnerId = currentMember.employerId ?? currentMember.id;
  const activeProjectMeta = projects.find((p) => p.id === activeProjectId) ?? projects[0];
  const [state, setState] = useState<PmsState>(() =>
    loadProjectWorkspace(currentMember, activeProjectMeta, workspaceOwnerId)
  );

  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);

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
    return [];
  });

  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [lastAvailFlights, setLastAvailFlights] = useState(state.gdsFlights);

  // Auto-pull full state (members, projects, workspaces, CRM clients) from Supabase on mount
  useEffect(() => {
    const cfg = loadCloudConfig();
    if (!cfg.enabled) return;
    void pullStateFromSupabase(cfg).then((remote) => {
      if (!remote) return;
      if (remote.members.length > 0) {
        setMembers(remote.members);
        localStorage.setItem(MEMBERS_KEY, JSON.stringify(remote.members));
      }
      if (Object.keys(remote.member_stats).length > 0) {
        setMemberStats(remote.member_stats);
        localStorage.setItem(STATS_KEY, JSON.stringify(remote.member_stats));
      }
      if (remote.site_visits.length > 0) {
        setSiteVisits(remote.site_visits);
      }
      Object.entries(remote.projects_map ?? {}).forEach(([ownerId, plist]) => {
        localStorage.setItem(projectsListKey(ownerId), JSON.stringify(plist));
      });
      Object.entries(remote.workspaces ?? {}).forEach(([key, ws]) => {
        const [ownerId, projId] = key.split('::');
        if (ownerId && projId) {
          localStorage.setItem(projectWsKey(ownerId, projId), JSON.stringify(ws));
        }
      });
    });
  }, []);

  // Debounced auto-push of ALL projects, workspaces, clients & members to Supabase
  useEffect(() => {
    const cfg = loadCloudConfig();
    if (!cfg.enabled) return;
    const timer = setTimeout(() => {
      const projects_map: Record<string, ProjectMeta[]> = {};
      const workspaces: Record<string, PmsState> = {};
      members.forEach((m) => {
        if (m.employerId) return;
        try {
          const pRaw = localStorage.getItem(projectsListKey(m.id));
          if (pRaw) {
            const plist = JSON.parse(pRaw) as ProjectMeta[];
            projects_map[m.id] = plist;
            plist.forEach((p) => {
              const wRaw = localStorage.getItem(projectWsKey(m.id, p.id));
              if (wRaw) workspaces[`${m.id}::${p.id}`] = JSON.parse(wRaw) as PmsState;
            });
          }
        } catch {
          // ignore
        }
      });
      void pushStateToSupabase(cfg, {
        members,
        member_stats: memberStats,
        site_visits: siteVisits,
        projects_map,
        workspaces,
      });
    }, 1200);
    return () => clearTimeout(timer);
  }, [state, members, memberStats, siteVisits, projects]);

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
    try {
      localStorage.setItem(VISITS_KEY, JSON.stringify(siteVisits));
    } catch {
      // ignore
    }
  }, [siteVisits]);

  useEffect(() => {
    try {
      localStorage.setItem(projectsListKey(workspaceOwnerId), JSON.stringify(projects));
      localStorage.setItem(activeProjectKey(workspaceOwnerId), activeProjectId);
    } catch {
      // ignore
    }
  }, [projects, activeProjectId, workspaceOwnerId]);

  useEffect(() => {
    try {
      localStorage.setItem(projectWsKey(workspaceOwnerId, activeProjectId), JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state, workspaceOwnerId, activeProjectId]);

  // Sync live metrics into memberStats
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
  }, [currentMember.id, state.products, state.reservations, state.tickets, state.pnrs.length]);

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

  const activateMemberSession = (member: MemberAccount) => {
    localStorage.setItem(CURRENT_MEMBER_KEY, member.id);
    setCurrentMemberId(member.id);
    setIsAuthenticated(true);
    setActiveStaffId(null);
    const info = ensureMemberProjects(member, members);
    setProjects(info.projects);
    setActiveProjectId(info.activeId);
    const proj = info.projects.find((p) => p.id === info.activeId) ?? info.projects[0];
    setState(loadProjectWorkspace(member, proj, info.ownerId));
    setAuthModalOpen(false);
  };

  const loginMember = async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    const now = Date.now();
    if (now < lockoutUntil) {
      const secs = Math.ceil((lockoutUntil - now) / 1000);
      return { ok: false, error: `Trop de tentatives échouées. Réessayez dans ${secs} secondes.` };
    }

    const found = members.find((m) => m.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      if (nextFails >= 5) setLockoutUntil(Date.now() + 60000);
      return { ok: false, error: 'Identifiants invalides.' };
    }

    const hashed = await hashPassword(email, password);
    // Admin account ONLY accepts salted SHA-256 hash; demo member accepts 'demo' or hash
    const matches =
      found.role === 'admin'
        ? found.password === hashed
        : found.password === hashed || (found.id === 'mem-demo-1' && password === 'demo');

    if (!matches) {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      if (nextFails >= 5) setLockoutUntil(Date.now() + 60000);
      return { ok: false, error: 'Identifiants invalides.' };
    }

    if (found.status === 'suspended') {
      return { ok: false, error: 'Compte suspendu. Contactez l’administrateur.' };
    }

    setFailedAttempts(0);
    setLockoutUntil(0);
    activateMemberSession(found);
    return { ok: true };
  };

  const registerMember = async (payload: RegisterPayload): Promise<{ ok: boolean; error?: string }> => {
    if (!payload.charterAccepted) {
      return { ok: false, error: 'Vous devez accepter la Charte de partage des statistiques pour créer un compte.' };
    }
    const pwdErr = validatePasswordStrength(payload.password);
    if (pwdErr) {
      return { ok: false, error: pwdErr };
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
      country: payload.country.trim() || 'International',
      role: 'member',
      status: 'active',
      charterAccepted: true,
      charterAcceptedAt: now,
      createdAt: now,
      lastActiveAt: now,
    };

    const updatedMembers = [...members, newMember];
    setMembers(updatedMembers);
    activateMemberSession(newMember);

    const cfg = loadCloudConfig();
    if (cfg.enabled) {
      void pushStateToSupabase(cfg, {
        members: updatedMembers,
        member_stats: memberStats,
        site_visits: siteVisits,
        projects_map: {},
        workspaces: {},
      });
    }
    return { ok: true };
  };

  const logoutMember = () => {
    localStorage.removeItem(CURRENT_MEMBER_KEY);
    setIsAuthenticated(false);
    setActiveStaffId(null);
    const fallback = members.find((m) => m.role !== 'admin' && !m.employerId) ?? members[0];
    setCurrentMemberId(fallback.id);
    const info = ensureMemberProjects(fallback, members);
    setProjects(info.projects);
    setActiveProjectId(info.activeId);
    setState(loadProjectWorkspace(fallback, info.projects[0], info.ownerId));
  };

  const createProject = (
    name: string,
    type: OrganizationType,
    city: string,
    country: string,
    currency: CurrencyDisplay = 'EUR'
  ) => {
    const newProj: ProjectMeta = {
      id: `proj-${Date.now()}`,
      name: name.trim(),
      type,
      city: city.trim() || 'Ville principale',
      country: country.trim() || currentMember.country,
      createdAt: new Date().toISOString().slice(0, 10),
      staff: [],
    };
    // Every newly created project starts blank (isBlank = true) so the user configures it from scratch
    const ws = createInitialPmsState(newProj.name, newProj.type, newProj.country, newProj.city, true);
    ws.currencyDisplay = currency;
    ws.studentName = currentMember.ownerName;
    localStorage.setItem(projectWsKey(currentMember.id, newProj.id), JSON.stringify(ws));
    setProjects((prev) => [...prev, newProj]);
    setActiveProjectId(newProj.id);
    setActiveStaffId(null);
    setState(ws);
  };

  const selectProject = (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    setActiveProjectId(target.id);
    setActiveStaffId(null);
    setState(loadProjectWorkspace(currentMember, target, workspaceOwnerId));
  };

  const deleteProject = (projectId: string) => {
    if (projects.length <= 1) {
      alert('Vous devez conserver au moins un projet actif.');
      return;
    }
    localStorage.removeItem(projectWsKey(workspaceOwnerId, projectId));
    const remaining = projects.filter((p) => p.id !== projectId);
    setProjects(remaining);
    if (activeProjectId === projectId) {
      setActiveProjectId(remaining[0].id);
      setActiveStaffId(null);
      setState(loadProjectWorkspace(currentMember, remaining[0], workspaceOwnerId));
    }
  };

  const createStaffAccount = async (payload: {
    name: string;
    email: string;
    password?: string;
    jobTitle: string;
    allowedModules: ModuleId[];
  }): Promise<{ ok: boolean; error?: string; inviteToken?: string }> => {
    const emailClean = payload.email.trim().toLowerCase();
    if (members.some((m) => m.email.toLowerCase() === emailClean)) {
      return { ok: false, error: 'Un compte existe déjà avec cet e-mail.' };
    }

    const now = new Date().toISOString().slice(0, 10);
    const inviteToken = `INV-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const tempHash = payload.password
      ? await hashPassword(emailClean, payload.password)
      : `PENDING:${inviteToken}`;

    const staffMemberAccount: MemberAccount = {
      id: `mem-stf-${Date.now()}`,
      email: payload.email.trim(),
      password: tempHash,
      ownerName: payload.name.trim(),
      companyName: activeProjectMeta.name,
      companyType: activeProjectMeta.type,
      country: activeProjectMeta.country,
      role: 'member',
      status: 'active',
      charterAccepted: true,
      charterAcceptedAt: now,
      createdAt: now,
      lastActiveAt: now,
      employerId: workspaceOwnerId,
      employerProjectId: activeProjectId,
    };

    const newStaff: StaffMember = {
      id: `stf-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim(),
      jobTitle: payload.jobTitle.trim() || 'Collaborateur',
      allowedModules: payload.allowedModules.length > 0 ? payload.allowedModules : ['dashboard'],
      active: true,
      addedAt: now,
      inviteToken,
      passwordSet: Boolean(payload.password),
    };

    setMembers((prev) => [...prev, staffMemberAccount]);
    setProjects((prev) =>
      prev.map((p) => (p.id === activeProjectId ? { ...p, staff: [...p.staff, newStaff] } : p))
    );
    setState((prev) => ({
      ...prev,
      staff: [...prev.staff, newStaff],
      logs: [makeLog(prev, 'Invitation employé', `${newStaff.name} (${newStaff.email})`), ...prev.logs],
    }));

    return { ok: true, inviteToken };
  };

  const acceptStaffInvite = async (
    email: string,
    inviteToken: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const pwdErr = validatePasswordStrength(newPassword);
    if (pwdErr) return { ok: false, error: pwdErr };
    const emailClean = email.trim().toLowerCase();
    const target = members.find((m) => m.email.toLowerCase() === emailClean && m.employerId);
    if (!target) {
      return { ok: false, error: 'Aucune invitation trouvée pour cet e-mail.' };
    }
    if (target.password !== `PENDING:${inviteToken.trim().toUpperCase()}` && !target.password.startsWith('PENDING:')) {
      return { ok: false, error: 'Ce compte a déjà activé son mot de passe. Connectez-vous.' };
    }
    if (target.password !== `PENDING:${inviteToken.trim().toUpperCase()}`) {
      return { ok: false, error: 'Code d’invitation incorrect.' };
    }

    const passwordHash = await hashPassword(emailClean, newPassword);
    const updatedMember: MemberAccount = { ...target, password: passwordHash };
    setMembers((prev) => prev.map((m) => (m.id === target.id ? updatedMember : m)));

    // Mark passwordSet in employer's project staff list
    if (target.employerId && target.employerProjectId) {
      try {
        const raw = localStorage.getItem(projectsListKey(target.employerId));
        if (raw) {
          const plist = JSON.parse(raw) as ProjectMeta[];
          const nextPlist = plist.map((p) =>
            p.id === target.employerProjectId
              ? {
                  ...p,
                  staff: p.staff.map((s) =>
                    s.email.toLowerCase() === emailClean ? { ...s, passwordSet: true } : s
                  ),
                }
              : p
          );
          localStorage.setItem(projectsListKey(target.employerId), JSON.stringify(nextPlist));
        }
      } catch {
        // ignore
      }
    }

    activateMemberSession(updatedMember);
    return { ok: true };
  };

  const addStaffMember = (staff: Omit<StaffMember, 'id' | 'addedAt'>) => {
    const created: StaffMember = {
      ...staff,
      id: `stf-${Date.now()}`,
      addedAt: new Date().toISOString().slice(0, 10),
    };
    setProjects((prev) =>
      prev.map((p) => (p.id === activeProjectId ? { ...p, staff: [...p.staff, created] } : p))
    );
    setState((prev) => ({ ...prev, staff: [...prev.staff, created] }));
  };

  const updateStaffPermissions = (staffId: string, allowedModules: ModuleId[]) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProjectId
          ? { ...p, staff: p.staff.map((s) => (s.id === staffId ? { ...s, allowedModules } : s)) }
          : p
      )
    );
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, allowedModules } : s)),
    }));
  };

  const toggleStaffActive = (staffId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProjectId
          ? { ...p, staff: p.staff.map((s) => (s.id === staffId ? { ...s, active: !s.active } : s)) }
          : p
      )
    );
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, active: !s.active } : s)),
    }));
  };

  const removeStaffMember = (staffId: string) => {
    if (activeStaffId === staffId) setActiveStaffId(null);
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProjectId ? { ...p, staff: p.staff.filter((s) => s.id !== staffId) } : p
      )
    );
    setState((prev) => ({
      ...prev,
      staff: prev.staff.filter((s) => s.id !== staffId),
    }));
  };

  const impersonateStaff = (staffId: string | null) => {
    setActiveStaffId(staffId);
    if (staffId) {
      const st = activeProjectMeta.staff.find((s) => s.id === staffId);
      if (st && st.allowedModules.length > 0 && !st.allowedModules.includes(state.activeModule)) {
        setState((prev) => ({ ...prev, activeModule: st.allowedModules[0] }));
      }
    }
  };

  const loggedInStaffRecord = currentMember.employerId
    ? (activeProjectMeta.staff ?? state.staff ?? []).find(
        (s) => s.email.toLowerCase() === currentMember.email.toLowerCase()
      ) ?? null
    : null;

  const activeStaff = loggedInStaffRecord
    ? loggedInStaffRecord
    : activeStaffId
      ? activeProjectMeta.staff.find((s) => s.id === activeStaffId) ?? null
      : null;

  const toggleMemberStatus = (memberId: string) => {
    if (currentMember.role !== 'admin') return;
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId && m.role !== 'admin'
          ? { ...m, status: m.status === 'active' ? 'suspended' : 'active' }
          : m
      )
    );
  };

  const changeMemberRole = (memberId: string, role: 'member' | 'admin') => {
    if (currentMember.role !== 'admin') return;
    setMembers((prev) => prev.map((m) => (m.id === memberId ? { ...m, role } : m)));
  };

  const deleteMember = (memberId: string) => {
    if (currentMember.role !== 'admin') return;
    const target = members.find((m) => m.id === memberId);
    if (!target || target.role === 'admin') return;
    localStorage.removeItem(projectsListKey(memberId));
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
  };

  const syncCloudNow = async (): Promise<{ ok: boolean; message: string }> => {
    if (currentMember.role !== 'admin') {
      return { ok: false, message: 'Accès réservé à l’administrateur.' };
    }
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
    const projects_map: Record<string, ProjectMeta[]> = {};
    const workspaces: Record<string, PmsState> = {};
    mergedMembers.forEach((m) => {
      if (m.employerId) return;
      try {
        const pRaw = localStorage.getItem(projectsListKey(m.id));
        if (pRaw) {
          const plist = JSON.parse(pRaw) as ProjectMeta[];
          projects_map[m.id] = plist;
          plist.forEach((p) => {
            const wRaw = localStorage.getItem(projectWsKey(m.id, p.id));
            if (wRaw) workspaces[`${m.id}::${p.id}`] = JSON.parse(wRaw) as PmsState;
          });
        }
      } catch {
        // ignore
      }
    });
    if (pulled) {
      Object.entries(pulled.projects_map ?? {}).forEach(([ownerId, plist]) => {
        if (!projects_map[ownerId]) {
          projects_map[ownerId] = plist;
          localStorage.setItem(projectsListKey(ownerId), JSON.stringify(plist));
        }
      });
      Object.entries(pulled.workspaces ?? {}).forEach(([key, ws]) => {
        if (!workspaces[key]) {
          workspaces[key] = ws;
          const [ownerId, projId] = key.split('::');
          if (ownerId && projId) localStorage.setItem(projectWsKey(ownerId, projId), JSON.stringify(ws));
        }
      });
    }
    const pushed = await pushStateToSupabase(cfg, {
      members: mergedMembers,
      member_stats: mergedStats,
      site_visits: mergedVisits,
      projects_map,
      workspaces,
    });
    return pushed
      ? { ok: true, message: `Synchronisé avec Supabase (${mergedMembers.length} membres, ${Object.keys(workspaces).length} projets).` }
      : { ok: false, message: 'Échec d’envoi vers Supabase (vérifiez URL, clé Anon et table SQL).' };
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

  const setRole = (role: UserRole) => {
    // Prevent non-admins from elevating to admin role
    if (role === 'admin' && currentMember.role !== 'admin') return;
    setState((prev) => ({ ...prev, role }));
  };
  const setMode = (mode: PedagogicalMode) => setState((prev) => ({ ...prev, mode }));
  const setLanguage = (language: Language) => setState((prev) => ({ ...prev, language }));
  const setCurrencyDisplay = (currencyDisplay: CurrencyDisplay) => setState((prev) => ({ ...prev, currencyDisplay }));
  const setActiveModule = (activeModule: ModuleId) => {
    if (activeModule === 'admin_panel' && currentMember.role !== 'admin') return;
    if (activeStaff && !activeStaff.allowedModules.includes(activeModule)) return;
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
      activeProjectMeta.name,
      activeProjectMeta.type,
      activeProjectMeta.country,
      activeProjectMeta.city
    );
    fresh.studentName = currentMember.ownerName;
    fresh.staff = activeProjectMeta.staff;
    if (currentMember.role === 'admin') fresh.role = 'admin';
    setState(fresh);
  };

  const importStateJson = (json: string): boolean => {
    const parsed = parseSafeJson<PmsState>(json);
    if (!parsed || !parsed.products || !parsed.scenarios) return false;
    setState(parsed);
    return true;
  };

  const updateOrganization = (organization: Organization) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProjectId
          ? { ...p, name: organization.name, type: organization.type, city: organization.city, country: organization.country }
          : p
      )
    );
    setState((prev) => ({
      ...prev,
      organization,
      logs: [makeLog(prev, 'Paramétrage projet / facturation', organization.name), ...prev.logs],
    }));
  };

  const addProduct = (prod: Omit<Product, 'id' | 'bookedCount'>) =>
    setState((prev) => {
      const newProd: Product = { ...prod, id: `prod-${Date.now()}`, bookedCount: 0 };
      return {
        ...prev,
        products: [newProd, ...prev.products],
        logs: [makeLog(prev, 'Ajout produit catalogue', `${newProd.code} - ${newProd.name}`), ...prev.logs],
      };
    });

  const updateProduct = (prod: Product) =>
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === prod.id ? prod : p)),
      logs: [makeLog(prev, 'Modification produit/tarif', `${prod.code} - ${prod.basePriceEur} €`), ...prev.logs],
    }));

  const updateProductFill = (productId: string, bookedCount: number, capacity?: number) =>
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              capacity: capacity !== undefined ? Math.max(1, capacity) : p.capacity,
              bookedCount: Math.max(0, Math.min(capacity !== undefined ? Math.max(1, capacity) : p.capacity, bookedCount)),
            }
          : p
      ),
      logs: [makeLog(prev, 'Ajustement taux de remplissage', `Produit ${productId} → ${bookedCount} réservés`), ...prev.logs],
    }));

  const deleteProduct = (id: string) =>
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
      logs: [makeLog(prev, 'Suppression produit', id), ...prev.logs],
    }));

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

  const updateTicketCategories = (ticketCategories: TicketCategoryConfig[]) =>
    setState((prev) => ({
      ...prev,
      ticketCategories,
      logs: [makeLog(prev, 'Personnalisation billetterie', `${ticketCategories.length} catégories`), ...prev.logs],
    }));

  const updateReservationSlots = (reservationSlots: string[]) =>
    setState((prev) => ({
      ...prev,
      reservationSlots,
      logs: [makeLog(prev, 'Personnalisation créneaux', reservationSlots.join(', ')), ...prev.logs],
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

    setState((prev) => {
      const clients = [...(prev.clients ?? [])];
      const emailNorm = res.clientEmail.trim().toLowerCase();
      const idx = clients.findIndex((c) => c.email.toLowerCase() === emailNorm && emailNorm !== 'client@example.com');
      const earnedPts = Math.max(10, Math.round(res.totalEur / 5));

      if (idx >= 0) {
        clients[idx] = {
          ...clients[idx],
          name: res.clientName,
          phone: res.clientPhone || clients[idx].phone,
          bookingsCount: clients[idx].bookingsCount + 1,
          totalSpentEur: Math.round((clients[idx].totalSpentEur + res.totalEur) * 100) / 100,
          loyaltyPoints: clients[idx].loyaltyPoints + earnedPts,
        };
      } else if (emailNorm) {
        clients.unshift({
          id: `cli-${Date.now()}`,
          name: res.clientName,
          email: res.clientEmail.trim(),
          phone: res.clientPhone.trim(),
          segment: res.clientSegment === 'child' ? 'adult' : res.clientSegment,
          loyaltyPoints: earnedPts,
          totalSpentEur: res.totalEur,
          bookingsCount: 1,
          optInPromo: true,
          createdAt: prev.clock.date,
        });
      }

      return {
        ...prev,
        clients,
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
      };
    });

    return created;
  };

  const addCrmClient = (client: Omit<CrmClient, 'id' | 'createdAt' | 'bookingsCount' | 'totalSpentEur'>) =>
    setState((prev) => {
      const created: CrmClient = {
        ...client,
        id: `cli-${Date.now()}`,
        bookingsCount: 0,
        totalSpentEur: 0,
        createdAt: prev.clock.date,
      };
      return {
        ...prev,
        clients: [created, ...(prev.clients ?? [])],
        logs: [makeLog(prev, 'Ajout client CRM', `${created.name} (${created.email})`), ...prev.logs],
      };
    });

  const updateCrmClient = (client: CrmClient) =>
    setState((prev) => ({
      ...prev,
      clients: (prev.clients ?? []).map((c) => (c.id === client.id ? client : c)),
    }));

  const deleteCrmClient = (id: string) =>
    setState((prev) => ({
      ...prev,
      clients: (prev.clients ?? []).filter((c) => c.id !== id),
      logs: [makeLog(prev, 'Suppression client CRM', id), ...prev.logs],
    }));

  const sendPromoCampaign = (campaign: Omit<PromoCampaign, 'id' | 'sentAt'>) =>
    setState((prev) => {
      const created: PromoCampaign = {
        ...campaign,
        id: `cmp-${Date.now()}`,
        sentAt: `${prev.clock.date} ${prev.clock.time}`,
      };
      return {
        ...prev,
        campaigns: [created, ...(prev.campaigns ?? [])],
        logs: [
          makeLog(prev, 'Campagne promo CRM', `${created.subject} (${created.recipientCount} destinataires)`),
          ...prev.logs,
        ],
      };
    });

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

  const updateReservationDetails = (
    id: string,
    updates: { productId?: string; date?: string; timeSlot?: string; adults?: number; children?: number }
  ) =>
    setState((prev) => {
      const target = prev.reservations.find((r) => r.id === id);
      if (!target) return prev;

      const nextProductId = updates.productId ?? target.productId;
      const nextProd = prev.products.find((p) => p.id === nextProductId);
      const nextAdults = updates.adults ?? target.adults;
      const nextChildren = updates.children ?? target.children;

      const updatedReservations = prev.reservations.map((r) =>
        r.id === id
          ? {
              ...r,
              productId: nextProductId,
              productName: nextProd?.name ?? r.productName,
              date: updates.date ?? r.date,
              timeSlot: updates.timeSlot ?? r.timeSlot,
              adults: nextAdults,
              children: nextChildren,
            }
          : r
      );

      // Recompute bookedCount automatically from active (non-cancelled/non-waitlist) reservations
      const updatedProducts = prev.products.map((p) => {
        const totalPax = updatedReservations
          .filter((r) => r.productId === p.id && r.status !== 'cancelled' && r.status !== 'refunded' && r.status !== 'waitlist')
          .reduce((sum, r) => sum + r.adults + r.children, 0);
        return { ...p, bookedCount: totalPax };
      });

      return {
        ...prev,
        reservations: updatedReservations,
        products: updatedProducts,
        logs: [
          makeLog(
            prev,
            'Déplacement / Modification réservation',
            `${target.reference} → ${updates.date ?? target.date} ${updates.timeSlot ?? target.timeSlot}`
          ),
          ...prev.logs,
        ],
      };
    });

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

  const deleteCircuit = (id: string) =>
    setState((prev) => ({
      ...prev,
      circuits: prev.circuits.filter((c) => c.id !== id),
      logs: [makeLog(prev, 'Suppression circuit', id), ...prev.logs],
    }));

  const addDestination = (site: Omit<DestinationSite, 'id'>) =>
    setState((prev) => {
      const created: DestinationSite = { ...site, id: `dest-${Date.now()}` };
      return {
        ...prev,
        destinations: [created, ...prev.destinations],
        logs: [makeLog(prev, 'Nouvelle fiche destination', created.name), ...prev.logs],
      };
    });

  const updateDestination = (site: DestinationSite) =>
    setState((prev) => ({
      ...prev,
      destinations: prev.destinations.map((d) => (d.id === site.id ? site : d)),
    }));

  const deleteDestination = (id: string) =>
    setState((prev) => ({
      ...prev,
      destinations: prev.destinations.filter((d) => d.id !== id),
      logs: [makeLog(prev, 'Suppression fiche destination', id), ...prev.logs],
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
          productId: prev.products[0]?.id ?? 'prod-1',
          productName: prev.products[0]?.name ?? 'Prestation',
          clientName: 'Groupe VIP (Incident)',
          clientEmail: 'vip@example.com',
          clientPhone: '+000 00 00 00',
          clientSegment: 'group',
          isAnglophone: true,
          date: prev.clock.date,
          timeSlot: '10:00',
          adults: 8,
          children: 0,
          specialRequests: 'Urgent group arrival — capacity check needed.',
          claimNote: 'Surbooking détecté : proposer un créneau alternatif.',
          claimStatus: 'open',
          subtotalEur: 280,
          taxEur: 50.4,
          totalEur: 330.4,
          status: 'waitlist',
          createdAt: prev.clock.date,
        };
        return {
          ...prev,
          reservations: [res, ...prev.reservations],
          logs: [makeLog(prev, 'Incident injecté', 'Surbooking groupe VIP', true), ...prev.logs],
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
                  claimNote: 'Incident injecté : le client signale une erreur de tarif sur son reçu.',
                }
              : r
          ),
          logs: [makeLog(prev, 'Incident injecté', 'Réclamation tarifaire ouverte', true), ...prev.logs],
        };
      }
      return {
        ...prev,
        cashRegister: { ...prev.cashRegister, refundsEur: prev.cashRegister.refundsEur + 45 },
        logs: [makeLog(prev, 'Incident injecté', 'Écart de caisse simulé (-45 €)', true), ...prev.logs],
      };
    });

  return (
    <PmsContext.Provider
      value={{
        state,
        members,
        currentMember,
        isAuthenticated,
        projects,
        activeProjectId,
        activeStaff,
        memberStats,
        siteVisits,
        isAuthModalOpen,
        setAuthModalOpen,
        loginMember,
        registerMember,
        logoutMember,
        createProject,
        selectProject,
        deleteProject,
        addStaffMember,
        createStaffAccount,
        acceptStaffInvite,
        updateStaffPermissions,
        toggleStaffActive,
        removeStaffMember,
        impersonateStaff,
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
        updateProduct,
        updateProductFill,
        deleteProduct,
        toggleProductActive,
        addPromoCode,
        updateTicketCategories,
        updateReservationSlots,
        addCrmClient,
        updateCrmClient,
        deleteCrmClient,
        sendPromoCampaign,
        createReservation,
        updateReservationStatus,
        updateReservationDetails,
        resolveReservationClaim,
        addCircuit,
        updateCircuit,
        deleteCircuit,
        addDestination,
        updateDestination,
        deleteDestination,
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

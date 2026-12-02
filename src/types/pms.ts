export type UserRole = 'student' | 'teacher' | 'admin';
export type PedagogicalMode = 'learning' | 'exercise' | 'exam';
export type Language = 'fr' | 'en';
export type CurrencyDisplay =
  | 'EUR'
  | 'XOF'
  | 'XAF'
  | 'USD'
  | 'GBP'
  | 'CAD'
  | 'CHF'
  | 'MAD'
  | 'TND'
  | 'JPY';
export type SeasonType = 'low' | 'mid' | 'high';

export type ModuleId =
  | 'projects_hub'
  | 'dashboard'
  | 'catalog'
  | 'reservations'
  | 'crm'
  | 'circuits'
  | 'tourism_info'
  | 'ticketing'
  | 'gds'
  | 'reports'
  | 'staff_team'
  | 'curriculum'
  | 'admin_panel';

export interface SimulatedClock {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  season: SeasonType;
}

export type OrganizationType = 'agency' | 'park' | 'museum' | 'resort' | 'cruise';

export interface BillingSettings {
  invoicePrefix: string;
  nextInvoiceNumber: number;
  legalName: string;
  taxId: string;
  address: string;
  email: string;
  phone: string;
  defaultDepositPct: number;
  paymentTermDays: 0 | 15 | 30 | 45;
  touristTaxPerNightEur: number;
  serviceFeePct: number;
  enabledPaymentMethods: ('cash' | 'card' | 'mobile_money' | 'bank_transfer')[];
  autoIssueInvoiceOnPay: boolean;
  footerNote: string;
}

export interface TicketCategoryConfig {
  id: string;
  label: string;
  priceEur: number;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  jobTitle: string;
  allowedModules: ModuleId[];
  active: boolean;
  addedAt: string;
  inviteToken?: string;
  passwordSet?: boolean;
}

export interface CrmClient {
  id: string;
  name: string;
  email: string;
  phone: string;
  segment: 'adult' | 'group' | 'resident' | 'vip';
  loyaltyPoints: number;
  totalSpentEur: number;
  bookingsCount: number;
  optInPromo: boolean;
  notes?: string;
  createdAt: string;
}

export interface PromoCampaign {
  id: string;
  subject: string;
  promoCode?: string;
  message: string;
  targetSegment: string;
  recipientCount: number;
  sentAt: string;
}

export interface ProjectMeta {
  id: string;
  name: string;
  type: OrganizationType;
  city: string;
  country: string;
  createdAt: string;
  staff: StaffMember[];
}

export interface Organization {
  id: string;
  name: string;
  type: OrganizationType;
  city: string;
  country: string;
  defaultCurrency: 'XOF' | 'EUR';
  taxRate: number; // e.g. 0.18 (18% TVA)
  agencyCommissionRate: number; // e.g. 0.12 (12%)
  cohort: string;
  billing: BillingSettings;
}

export interface MemberAccount {
  id: string;
  email: string;
  password: string;
  ownerName: string;
  companyName: string;
  companyType: OrganizationType;
  country: string;
  role: 'member' | 'admin';
  status: 'active' | 'suspended';
  charterAccepted: boolean;
  charterAcceptedAt: string;
  createdAt: string;
  lastActiveAt: string;
  employerId?: string;
  employerProjectId?: string;
}

export interface MemberUsageStats {
  memberId: string;
  roomsBookedCount: number;
  itemsSoldCount: number;
  totalRevenueEur: number;
  reservationsCount: number;
  ticketsCount: number;
  pnrsCount: number;
  moduleUsageCounts: Record<string, number>;
}

export type ProductCategory = 'visit' | 'activity' | 'circuit' | 'package' | 'accommodation' | 'transport';

export interface Product {
  id: string;
  code: string;
  name: string;
  nameEn: string;
  category: ProductCategory;
  description: string;
  durationHours: number;
  capacity: number;
  bookedCount: number;
  basePriceEur: number;
  childDiscountPct: number;
  groupDiscountPct: number;
  residentDiscountPct: number;
  seasonMultipliers: Record<SeasonType, number>;
  active: boolean;
  location: string;
}

export interface PromoCode {
  code: string;
  discountPct: number;
  minParticipants: number;
  active: boolean;
  description: string;
}

export type ReservationStatus = 'quote' | 'confirmed' | 'paid' | 'waitlist' | 'cancelled' | 'refunded';

export interface Reservation {
  id: string;
  reference: string;
  productId: string;
  productName: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientSegment: 'adult' | 'child' | 'group' | 'resident';
  isAnglophone?: boolean;
  date: string;
  timeSlot: string;
  adults: number;
  children: number;
  nights?: number;
  promoCode?: string;
  specialRequests?: string;
  claimNote?: string;
  claimStatus?: 'none' | 'open' | 'resolved';
  subtotalEur: number;
  taxEur: number;
  touristTaxEur?: number;
  serviceFeeEur?: number;
  totalEur: number;
  status: ReservationStatus;
  voucherCode?: string;
  invoiceNumber?: string;
  createdAt: string;
}

export interface CircuitStep {
  id: string;
  day: number;
  title: string;
  supplierName: string;
  type: 'accommodation' | 'transport' | 'activity' | 'guide' | 'meal';
  costPerPersonEur: number;
  fixedCostEur: number;
  clientPriceEur?: number;
  lockedSeats: number;
}

export interface Circuit {
  id: string;
  code: string;
  name: string;
  destination: string;
  durationDays: number;
  participants: number;
  targetMarginPct: number;
  showItemizedPricesToClient?: boolean;
  steps: CircuitStep[];
  depositPaidEur: number;
  status: 'draft' | 'quoted' | 'confirmed' | 'completed';
  contractSigned: boolean;
  insuranceIncluded: boolean;
}

export interface DestinationSite {
  id: string;
  name: string;
  region: string;
  category: 'heritage' | 'nature' | 'culture' | 'beach' | 'gastronomy';
  summary: string;
  summaryEn: string;
  bestSeason: string;
  weather: string;
  accessInfo: string;
  practicalTips: string;
  highlights: string[];
}

export interface TicketSale {
  id: string;
  ticketNumber: string;
  eventName: string;
  category: string;
  holderName: string;
  quantity: number;
  unitPriceEur: number;
  totalEur: number;
  channel: 'desk' | 'online';
  paymentMethod: 'cash' | 'card' | 'mobile_money';
  checkedIn: boolean;
  issuedAt: string;
}

export interface CashRegisterSession {
  id: string;
  openedAt: string;
  closedAt?: string;
  openingFloatEur: number;
  cashCollectedEur: number;
  cardCollectedEur: number;
  mobileMoneyCollectedEur: number;
  refundsEur: number;
  status: 'open' | 'closed';
}

export interface GdsFlight {
  id: string;
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  date: string; // e.g. 25NOV
  depTime: string;
  arrTime: string;
  classes: Record<string, number>; // e.g. { Y: 9, B: 4, J: 2 }
  baseFareEur: number;
  taxesEur: number;
}

export interface GdsHotel {
  id: string;
  cityCode: string;
  name: string;
  stars: number;
  ratePerNightEur: number;
  availableRooms: number;
}

export interface GdsCar {
  id: string;
  cityCode: string;
  vendor: string;
  vehicleClass: string;
  dailyRateEur: number;
  available: number;
}

export interface PnrSegment {
  id: string;
  type: 'air' | 'hotel' | 'car' | 'train';
  summary: string;
  status: 'HK' | 'HL' | 'XX'; // HK = Confirmed, XX = Cancelled
  priceEur: number;
  taxesEur: number;
}

export interface PnrRecord {
  recordLocator: string; // e.g. X7K9M2
  passengers: string[];
  contact: string;
  ticketingDeadline: string;
  remarks: string[];
  segments: PnrSegment[];
  ticketIssued: boolean;
  ticketNumbers: string[];
  queueNumber?: string;
  totalEur: number;
}

export interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'error' | 'success';
  text: string;
}

export interface Scenario {
  id: string;
  code: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  titleEn: string;
  category: 'reservation' | 'circuit' | 'info' | 'ticketing' | 'gds' | 'incident' | 'management';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isAnglophone?: boolean;
  hasIncident?: boolean;
  brief: string;
  briefEn: string;
  objectives: string[];
  expectedModule: ModuleId;
  timeLimitMinutes?: number;
  maxPoints: number;
  hint: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseLevel {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  subtitle: string;
  objectives: string[];
  tutorialSteps: string[];
  caseStudy: {
    title: string;
    context: string;
    deliverable: string;
  };
  quiz: QuizQuestion[];
}

export interface ActionLog {
  id: string;
  timestamp: string;
  role: UserRole;
  mode: PedagogicalMode;
  module: ModuleId;
  action: string;
  details: string;
  isError?: boolean;
  errorFeedback?: string;
}

export interface StudentEvaluation {
  id: string;
  studentName: string;
  cohort: string;
  scenarioId: string;
  scenarioTitle: string;
  mode: PedagogicalMode;
  score: number;
  maxScore: number;
  completedAt: string;
  locked: boolean;
}

export interface PmsState {
  role: UserRole;
  mode: PedagogicalMode;
  language: Language;
  currencyDisplay: CurrencyDisplay;
  activeModule: ModuleId;
  activeScenarioId: string;
  studentName: string;
  clock: SimulatedClock;
  organization: Organization;
  products: Product[];
  promoCodes: PromoCode[];
  reservations: Reservation[];
  circuits: Circuit[];
  destinations: DestinationSite[];
  tickets: TicketSale[];
  ticketCategories: TicketCategoryConfig[];
  reservationSlots: string[];
  staff: StaffMember[];
  clients: CrmClient[];
  campaigns: PromoCampaign[];
  cashRegister: CashRegisterSession;
  gdsFlights: GdsFlight[];
  gdsHotels: GdsHotel[];
  gdsCars: GdsCar[];
  pnrs: PnrRecord[];
  activePnrLocator: string | null;
  terminalHistory: TerminalLine[];
  scenarios: Scenario[];
  completedScenarioIds: string[];
  quizScores: Record<number, number>;
  badges: string[];
  points: number;
  logs: ActionLog[];
  evaluations: StudentEvaluation[];
}

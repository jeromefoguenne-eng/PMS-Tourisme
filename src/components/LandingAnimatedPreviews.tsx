import React, { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Activity,
  BarChart3,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Cloud,
  CreditCard,
  Globe,
  GraduationCap,
  QrCode,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';

/** Smoothly interpolates a displayed integer toward `value` over ~550ms. */
const AnimatedNumber: React.FC<{ value: number; suffix?: string; format?: boolean }> = ({
  value,
  suffix = '',
  format = true,
}) => {
  const [display, setDisplay] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const start = currentRef.current;
    const diff = value - start;
    if (diff === 0) return;

    const duration = 550;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(start + diff * eased);
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  const formatted = format ? display.toLocaleString('fr-FR') : String(display);
  return (
    <span className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
};

interface LiveBookingItem {
  id: string;
  guest: string;
  pax: number;
  activity: string;
  amount: number;
  channel: 'Web' | 'Guichet' | 'Agence';
  status: string;
  time: string;
}

const BOOKING_POOL: Omit<LiveBookingItem, 'id' | 'time'>[] = [
  {
    guest: 'Famille Dupont',
    pax: 4,
    activity: 'Visite Guidée Citadelle',
    amount: 112,
    channel: 'Web',
    status: 'Confirmée',
  },
  {
    guest: 'École Horizon',
    pax: 18,
    activity: 'Parc Naturel & Atelier',
    amount: 324,
    channel: 'Agence',
    status: 'Facturée',
  },
  {
    guest: 'Léa Moreau',
    pax: 2,
    activity: 'Croisière Panoramique',
    amount: 90,
    channel: 'Web',
    status: 'Payée CB',
  },
  {
    guest: 'Marc Van Der Berg',
    pax: 3,
    activity: 'Pass Musée + Audioguide',
    amount: 54,
    channel: 'Guichet',
    status: 'Billet QR',
  },
  {
    guest: 'Agence Voyages Sud',
    pax: 12,
    activity: 'Circuit Découverte 1J',
    amount: 480,
    channel: 'Agence',
    status: 'Confirmée',
  },
  {
    guest: 'Sophie & Thomas',
    pax: 2,
    activity: 'Dégustation & Terroir',
    amount: 76,
    channel: 'Web',
    status: 'Payée CB',
  },
];

/**
 * Hero animated dashboard mockup showing live incoming reservations,
 * ticking KPIs, dynamic occupancy bars, and cloud sync feedback.
 */
export const HeroDashboardPreview: React.FC = () => {
  const [step, setStep] = useState(0);
  const [revenue, setRevenue] = useState(1840);
  const [bookingsCount, setBookingsCount] = useState(14);
  const [visitorsCount, setVisitorsCount] = useState(42);
  const [occupancy, setOccupancy] = useState(68);
  const [feed, setFeed] = useState<LiveBookingItem[]>([
    { ...BOOKING_POOL[2], id: 'init-1', time: 'À l’instant' },
    { ...BOOKING_POOL[3], id: 'init-2', time: 'Il y a 2 min' },
    { ...BOOKING_POOL[5], id: 'init-3', time: 'Il y a 5 min' },
  ]);
  const [toastText, setToastText] = useState('Sauvegarde Cloud Supabase active');

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => {
        const next = prev + 1;
        const cycleIdx = next % BOOKING_POOL.length;
        const tpl = BOOKING_POOL[cycleIdx];

        // Reset gently after 6 additions so numbers stay realistic & readable
        if (next % 7 === 0) {
          setRevenue(1840);
          setBookingsCount(14);
          setVisitorsCount(42);
          setOccupancy(68);
        } else {
          setRevenue((r) => r + tpl.amount);
          setBookingsCount((c) => c + 1);
          setVisitorsCount((v) => v + tpl.pax);
          setOccupancy((o) => Math.min(96, o + Math.max(2, Math.round(tpl.pax / 2))));
        }

        setFeed((prevFeed) => [
          { ...tpl, id: `live-${next}`, time: 'En direct' },
          ...prevFeed.slice(0, 3).map((item, idx) => ({
            ...item,
            time: idx === 0 ? 'Il y a 1 min' : idx === 1 ? 'Il y a 3 min' : 'Il y a 6 min',
          })),
        ]);

        setToastText(
          next % 2 === 0
            ? `Nouvelle résa : ${tpl.guest} (+${tpl.amount} €)`
            : 'Synchronisé sur Supabase Cloud ✓',
        );

        return next;
      });
    }, 2500);

    return () => clearInterval(timer);
  }, []);

  const webShare = Math.min(88, 52 + ((step * 7) % 30));
  const deskShare = Math.min(82, 40 + ((step * 5) % 35));
  const agencyShare = Math.min(90, 34 + ((step * 9) % 42));

  return (
    <div className="relative rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden text-left">
      {/* Top Browser / App Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/90 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2 text-[11px] font-bold text-slate-700">
            OpenTourismPMS · Tableau de bord temps réel
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
            En direct
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-cyan-50 border border-cyan-200 px-2.5 py-0.5 text-[10px] font-semibold text-[#0891B2]">
            <Cloud className="h-3 w-3" /> Cloud Sync
          </span>
        </div>
      </div>

      {/* App Shell */}
      <div className="grid grid-cols-1 md:grid-cols-12 bg-slate-50/40">
        {/* Mini Sidebar */}
        <aside className="hidden md:flex md:col-span-3 flex-col justify-between border-r border-slate-200 bg-white p-3.5">
          <div className="space-y-1">
            <div className="px-2.5 py-1.5 rounded-lg bg-cyan-50 text-[#0891B2] text-xs font-bold flex items-center gap-2">
              <BarChart3 className="h-3.5 w-3.5" /> Tableau de bord
            </div>
            <div className="px-2.5 py-1.5 rounded-lg text-slate-600 text-xs font-medium flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CalendarCheck className="h-3.5 w-3.5 text-slate-400" /> Réservations
              </span>
              <span className="rounded-full bg-orange-100 px-1.5 py-0.2 text-[10px] font-bold text-[#EA580C] tabular-nums">
                {bookingsCount}
              </span>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg text-slate-600 text-xs font-medium flex items-center gap-2">
              <QrCode className="h-3.5 w-3.5 text-slate-400" /> Billetterie QR
            </div>
            <div className="px-2.5 py-1.5 rounded-lg text-slate-600 text-xs font-medium flex items-center gap-2">
              <Users className="h-3.5 w-3.5 text-slate-400" /> CRM Clients
            </div>
            <div className="px-2.5 py-1.5 rounded-lg text-slate-600 text-xs font-medium flex items-center gap-2">
              <GraduationCap className="h-3.5 w-3.5 text-slate-400" /> Parcours (6 Niv.)
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <div className="text-[10px] font-semibold text-slate-500 uppercase">Devise active</div>
            <div className="mt-1 flex items-center justify-between text-xs font-bold text-slate-800">
              <span>EUR (€)</span>
              <span className="text-[10px] font-semibold text-[#0891B2]">⇄ FCFA</span>
            </div>
          </div>
        </aside>

        {/* Main Animated Content */}
        <div className="md:col-span-9 p-4 sm:p-5 space-y-4">
          {/* 4 Live KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Chiffre du jour
              </div>
              <div className="mt-1 text-lg sm:text-xl font-extrabold text-slate-900">
                <AnimatedNumber value={revenue} suffix=" €" />
              </div>
              <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                <TrendingUp className="h-3 w-3" /> +{12 + (step % 9)}% vs hier
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Réservations
              </div>
              <div className="mt-1 text-lg sm:text-xl font-extrabold text-[#0891B2]">
                <AnimatedNumber value={bookingsCount} />
              </div>
              <div className="mt-1 text-[10px] font-medium text-slate-500">Confirmées ce jour</div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Visiteurs attendus
              </div>
              <div className="mt-1 text-lg sm:text-xl font-extrabold text-[#F97316]">
                <AnimatedNumber value={visitorsCount} suffix=" pax" />
              </div>
              <div className="mt-1 text-[10px] font-medium text-slate-500">Groupes & individuels</div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <span>Occupation</span>
                <span className="text-[#0891B2] font-bold">
                  <AnimatedNumber value={occupancy} suffix="%" />
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0891B2] to-[#F97316] transition-all duration-700 ease-out"
                  style={{ width: `${occupancy}%` }}
                />
              </div>
              <div className="mt-1.5 text-[10px] text-slate-500">Capacité créneaux</div>
            </div>
          </div>

          {/* Live Bookings Stream + Channel Bars */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            {/* Live Reservations Feed */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <Activity className="h-3.5 w-3.5 text-[#F97316]" />
                  Flux de réservations en direct
                </div>
                <span className="text-[10px] font-semibold text-slate-400">Mise à jour auto</span>
              </div>
              <div className="space-y-2">
                {feed.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-all duration-500 ${
                      idx === 0
                        ? 'border-cyan-200 bg-cyan-50/70 shadow-2xs scale-[1.01]'
                        : 'border-slate-100 bg-slate-50/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-bold text-slate-800 truncate">
                        {idx === 0 && (
                          <span className="inline-block h-2 w-2 rounded-full bg-[#F97316] animate-pulse shrink-0" />
                        )}
                        <span className="truncate">{item.guest}</span>
                        <span className="text-[10px] font-semibold text-slate-500 shrink-0">
                          · {item.pax} pers.
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {item.activity} · <span className="text-slate-400">{item.time}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-extrabold text-slate-900 tabular-nums">+{item.amount} €</div>
                      <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic Channels & Toast */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
              <div>
                <div className="text-xs font-bold text-slate-800 mb-3">Répartition par canal</div>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                      <span>Réservations Web</span>
                      <span className="tabular-nums text-[#0891B2]">{webShare}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0891B2] transition-all duration-700"
                        style={{ width: `${webShare}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                      <span>Billetterie Guichet</span>
                      <span className="tabular-nums text-[#F97316]">{deskShare}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F97316] transition-all duration-700"
                        style={{ width: `${deskShare}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                      <span>Agences & Groupes</span>
                      <span className="tabular-nums text-emerald-600">{agencyShare}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                        style={{ width: `${agencyShare}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Toast */}
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-800 transition-all duration-500">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="truncate">{toastText}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TICKETS_CYCLE = [
  {
    code: 'TKT-2026-841',
    title: 'Pass Citadelle & Musée',
    buyer: 'Claire Laurent · 2 pers.',
    payment: 'Carte Bancaire',
    eur: 36,
    fcfa: 23600,
    marginPct: 38,
    paxBooked: 18,
    breakEvenPax: 12,
  },
  {
    code: 'TKT-2026-842',
    title: 'Circuit Vallée & Dégustation',
    buyer: 'Groupe Découverte · 8 pers.',
    payment: 'Mobile Money',
    eur: 280,
    fcfa: 183600,
    marginPct: 44,
    paxBooked: 24,
    breakEvenPax: 12,
  },
  {
    code: 'TKT-2026-843',
    title: 'Excursion Bateau Express',
    buyer: 'Karim Benali · 3 pers.',
    payment: 'Espèces Caisse',
    eur: 75,
    fcfa: 49200,
    marginPct: 31,
    paxBooked: 15,
    breakEvenPax: 12,
  },
];

/**
 * Animated Showcase 1: Live QR Ticketing emission + Circuit Profitability calculator.
 */
export const TicketingCircuitsPreview: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    const cycle = setInterval(() => {
      setScanned(false);
      setIdx((i) => (i + 1) % TICKETS_CYCLE.length);
      setTimeout(() => setScanned(true), 950);
    }, 3000);
    const initialScan = setTimeout(() => setScanned(true), 700);
    return () => {
      clearInterval(cycle);
      clearTimeout(initialScan);
    };
  }, []);

  const current = TICKETS_CYCLE[idx];
  const progressPct = Math.min(100, Math.round((current.paxBooked / 30) * 100));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <QrCode className="h-4 w-4 text-[#0891B2]" />
          Billetterie QR & Rentabilité Circuits
        </div>
        <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-[10px] font-bold text-[#0891B2]">
          Simulation temps réel
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Live QR Ticket Card */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0891B2]">
                {current.code}
              </span>
              <h4 className="text-sm font-extrabold text-slate-900 mt-0.5">{current.title}</h4>
              <p className="text-[11px] text-slate-500">{current.buyer}</p>
            </div>
            <div className="rounded-lg bg-white p-1.5 border border-slate-200 shadow-2xs shrink-0">
              <QRCodeSVG value={`OPENTOURISMPMS:${current.code}`} size={54} />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-xs">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
              <CreditCard className="h-3.5 w-3.5 text-slate-400" />
              {current.payment}
            </span>
            <div className="text-right">
              <div className="font-extrabold text-slate-900">
                <AnimatedNumber value={current.eur} suffix=" €" />
              </div>
              <div className="text-[10px] font-medium text-slate-500">
                <AnimatedNumber value={current.fcfa} suffix=" FCFA" />
              </div>
            </div>
          </div>

          <div
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition-all duration-300 ${
              scanned
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {scanned ? 'Billet émis & QR validé ✓' : 'Génération du QR code...'}
          </div>
        </div>

        {/* Live Circuit Margin & Break-even */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Marge & Seuil de rentabilité</span>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-extrabold text-emerald-700">
                +<AnimatedNumber value={current.marginPct} suffix="%" />
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Calcul automatique selon coûts fixes, prestataires et capacité.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[11px] font-semibold text-slate-700">
              <span>Participants inscrits</span>
              <span className="text-[#F97316] font-bold">
                <AnimatedNumber value={current.paxBooked} suffix=" / 30 pax" />
              </span>
            </div>
            <div className="relative h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              {/* Break-even marker at 40% (12/30) */}
              <div className="absolute left-[40%] top-0 bottom-0 w-0.5 bg-slate-400 z-10" />
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0891B2] to-emerald-500 transition-all duration-700"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0 pax</span>
              <span className="font-semibold text-slate-600">Seuil : {current.breakEvenPax} pax ✓</span>
              <span>30 pax</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
              <div className="text-[10px] text-slate-500">TVA & Frais</div>
              <div className="text-xs font-bold text-slate-800">Facturation auto</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
              <div className="text-[10px] text-slate-500">Clôture</div>
              <div className="text-xs font-bold text-slate-800">Journal de caisse</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PROJECTS_CYCLE = [
  { name: 'Office de Tourisme Liège', type: 'Office / Agence', crmCount: 128, level: 4 },
  { name: 'Domaine des Grottes', type: 'Site & Billetterie', crmCount: 132, level: 5 },
  { name: 'Horizon Voyages & GDS', type: 'Tour-Opérateur', crmCount: 137, level: 6 },
];

/**
 * Animated Showcase 2: Multi-projects, Supabase Cloud Sync, CRM loyalty, Staff & Pedagogical Track.
 */
export const MultiProjectCloudPreview: React.FC = () => {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((i) => (i + 1) % PROJECTS_CYCLE.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  const proj = PROJECTS_CYCLE[idx];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xl space-y-4">
      {/* Header with Cloud Sync badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <Building2 className="h-4 w-4 text-[#F97316]" />
          Multi-Projets, CRM & Cloud Supabase
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
          <Cloud className="h-3 w-3" /> Synchronisé entre appareils
        </span>
      </div>

      {/* Animated Project Switcher */}
      <div className="grid grid-cols-3 gap-2">
        {PROJECTS_CYCLE.map((p, i) => (
          <div
            key={p.name}
            className={`rounded-xl border p-2.5 transition-all duration-500 ${
              i === idx
                ? 'border-[#0891B2] bg-cyan-50/70 shadow-2xs'
                : 'border-slate-200 bg-slate-50/60 opacity-75'
            }`}
          >
            <div className="text-[11px] font-bold text-slate-900 truncate">{p.name}</div>
            <div className="text-[10px] text-slate-500 truncate">{p.type}</div>
          </div>
        ))}
      </div>

      {/* Live CRM + Staff + Pedagogical Track */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#0891B2]" /> CRM & Fidélisation
            </span>
            <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#EA580C]">
              +50 pts auto
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-extrabold text-slate-900">
              <AnimatedNumber value={proj.crmCount} />
            </div>
            <span className="text-[11px] text-emerald-700 font-semibold">Opt-in promo actif ✓</span>
          </div>
          <div className="text-[10px] text-slate-500">
            Sauvegarde cloud pérenne des clients & campagnes e-mail.
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#F97316]" /> Équipe & Formation
            </span>
            <span className="text-[10px] font-bold text-[#0891B2]">
              Niveau {proj.level}/6
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['Réservations', 'Billetterie', 'CRM', 'GDS', 'Rapports'].map((mod, mIdx) => (
              <span
                key={mod}
                className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors duration-500 ${
                  (idx + mIdx) % 2 === 0
                    ? 'bg-white border border-cyan-200 text-[#0891B2]'
                    : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                ✓ {mod}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 pt-0.5">
            <Globe className="h-3 w-3 text-[#0891B2]" />
            <span>22 scénarios guidés · Terminal GDS intégré</span>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Demo Banner */}
      <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-cyan-50 to-orange-50 border border-slate-200 px-3.5 py-2.5 text-xs">
        <span className="flex items-center gap-2 font-semibold text-slate-700">
          <Sparkles className="h-3.5 w-3.5 text-[#F97316]" />
          Mode Démo animée disponible sur chaque onglet
        </span>
        <span className="font-bold text-[#0891B2]">100 % Gratuit</span>
      </div>
    </div>
  );
};

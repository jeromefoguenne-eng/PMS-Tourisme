import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Building2,
  CalendarCheck,
  Compass,
  FileCheck2,
  Globe,
  GraduationCap,
  Map,
  ShieldCheck,
  Terminal,
  Ticket,
  UserPlus,
} from 'lucide-react';
import { usePms } from '../store/PmsContext';

interface LandingPageProps {
  onEnterApp: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp }) => {
  const { setAuthModalOpen, currentMember, setLanguage, state } = usePms();

  const modules = [
    {
      icon: Building2,
      title: '1. Paramétrage & Facturation Modulaire',
      desc: 'Catalogue activités, chambres, tarifs saisonniers, TVA, taxe de séjour, acomptes et mentions légales.',
    },
    {
      icon: CalendarCheck,
      title: '2. Réservations & Relation Client',
      desc: 'Guichet & en ligne, listes d’attente, devis, factures PDF, vouchers QR et gestion des réclamations.',
    },
    {
      icon: Map,
      title: '3. Circuits & Forfaits',
      desc: 'Coûts fixes/variables, calcul de marge, seuil de rentabilité, prestataires et dossier voyage.',
    },
    {
      icon: Globe,
      title: '4. Office de Tourisme',
      desc: 'Fiches destination (Ouidah, Ganvié, Abomey, Pendjari), météo, accès PMR et programmes sur mesure.',
    },
    {
      icon: Ticket,
      title: '5. Billetterie QR & Caisse',
      desc: 'Vente guichet/en ligne, Mobile Money, QR codes scannables, contrôle d’accès et clôture de caisse.',
    },
    {
      icon: Terminal,
      title: '6. Terminal GDS (Amadeus)',
      desc: 'Double mode Lignes de commande (AN, SS, NM, FXP, ET, TTP) et Graphique assisté.',
    },
    {
      icon: BarChart3,
      title: '7. Pilotage, Rapports & Admin',
      desc: 'KPIs temps réel, suivi de cohorte, exports CSV/Excel/PDF et espace Admin multi-membres.',
    },
    {
      icon: GraduationCap,
      title: 'Parcours Pédagogique (6 Niveaux)',
      desc: '22+ scénarios pratiques, modes Apprentissage / Exercice / Examen, quiz et badges.',
    },
  ];

  const logoUrl = `${import.meta.env.BASE_URL}logo-opentourismpms.jpg`;

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Navbar (White dominant, generous height & large logo) */}
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-20 sm:h-24">
          <div className="flex items-center gap-3">
            <img
              src={logoUrl}
              alt="OpenTourismPMS"
              className="h-14 sm:h-20 w-auto object-contain"
            />
            <span className="hidden md:inline-block rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold text-[#0891B2] border border-cyan-100">
              Open Source · Gratuit
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setLanguage(state.language === 'fr' ? 'en' : 'fr')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              {state.language === 'fr' ? 'FR | EN' : 'EN | FR'}
            </button>
            <button
              onClick={() => setAuthModalOpen(true)}
              className="hidden sm:flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <UserPlus className="h-3.5 w-3.5 text-[#0891B2]" /> Créer un espace / Connexion
            </button>
            <button
              onClick={onEnterApp}
              className="flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e7490] shadow-xs"
            >
              Ouvrir le PMS <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section (White-dominant with logo Cyan & Coral accents) */}
      <section className="bg-gradient-to-b from-white via-cyan-50/40 to-white border-b border-slate-100 py-14 sm:py-20 px-4 sm:px-6">
        <div className="mx-auto max-w-5xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3.5 py-1 text-xs font-semibold text-[#EA580C] border border-orange-200">
            Open Source · Tourisme, Hôtellerie & Formation
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-slate-900">
            Le PMS Open Source pour le <span className="text-[#0891B2]">Tourisme</span>, l’Hôtellerie & la{' '}
            <span className="text-[#F97316]">Formation</span>
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
            Gérez vos réservations, chambres, circuits, billetterie QR, terminal GDS Amadeus et facturation modulaire
            gratuitement en ligne — ou formez vos étudiants sur un simulateur réaliste sans risque.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={onEnterApp}
              className="flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 text-sm font-bold text-white hover:bg-[#ea580c] transition shadow-md"
            >
              Accéder à l’espace ({currentMember.companyName}) <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                setAuthModalOpen(true);
              }}
              className="flex items-center gap-2 rounded-xl border border-[#0891B2] bg-white px-6 py-3 text-sm font-semibold text-[#0891B2] hover:bg-cyan-50 transition"
            >
              <UserPlus className="h-4 w-4" /> Créer mon compte entreprise gratuit
            </button>
          </div>
        </div>
      </section>

      {/* 2 Audiences */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-2">
            <div className="inline-flex items-center gap-2 rounded-lg bg-teal-50 px-3 py-1 text-xs font-bold text-[#0891B2]">
              <GraduationCap className="h-4 w-4" /> Écoles & Universités
            </div>
            <h2 className="text-lg font-bold text-slate-900">Simulateur Pédagogique Complet</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Parcours en 6 niveaux, 22+ scénarios ancrés au Bénin et à l’international, horloge simulée, injection
              d’incidents par l’enseignant, modes Apprentissage / Exercice / Examen et export des notes CSV/Excel.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-2">
            <div className="inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
              <Building2 className="h-4 w-4" /> Petites Entreprises Touristiques
            </div>
            <h2 className="text-lg font-bold text-slate-900">Espace Entreprise Gratuit & Sauvegardé</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Créez votre compte en 30 secondes, personnalisez votre facturation (TVA, taxe de séjour, Mobile Money,
              FCFA/EUR) et pilotez vos chambres, visites et circuits en ligne sans licence coûteuse.
            </p>
          </div>
        </div>
      </section>

      {/* 8 Modules Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-extrabold text-slate-900">Une suite complète en 7 modules + Parcours</h2>
          <p className="text-sm text-slate-500">
            Double devise FCFA / EUR · Interface bilingue FR / EN · Sauvegarde locale & synchro Cloud Supabase optionnelle
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.title}
                onClick={onEnterApp}
                className="cursor-pointer rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs hover:border-[#0891B2] hover:shadow-md transition space-y-2.5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-[#0891B2]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">{m.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{m.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Charter & Open Source Banner */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 pb-14">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <FileCheck2 className="h-4 w-4 text-amber-600" /> Charte Open Source & Partage des Statistiques
            </div>
            <p className="text-xs text-slate-700 max-w-2xl leading-relaxed">
              OpenTourismPMS est gratuit pour tous. En créant un compte membre, vous acceptez de partager vos
              statistiques agrégées d’activité (chambres réservées, chiffre d’affaires, ventes et usage des modules)
              avec l’administrateur de la plateforme.
            </p>
          </div>
          <button
            onClick={() => setAuthModalOpen(true)}
            className="shrink-0 flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0e7490]"
          >
            <ShieldCheck className="h-4 w-4" /> Lire la Charte & S’inscrire
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-5 px-4 text-center text-xs text-slate-500">
        OpenTourismPMS · Open Source · Développé dans le cadre du projet HECh / LabDra Bénin
      </footer>
    </div>
  );
};

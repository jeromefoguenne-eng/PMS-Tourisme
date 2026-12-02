import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  GraduationCap,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { usePms } from '../store/PmsContext';
import type { OrganizationType } from '../types/pms';

interface LandingPageProps {
  onEnterApp: () => void;
  onStartDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp, onStartDemo }) => {
  const { setAuthModalOpen, currentMember, isAuthenticated, setLanguage, state, loginMember, registerMember } =
    usePms();

  const logoUrl = `${import.meta.env.BASE_URL}logo-opentourismpms.jpg`;
  const promo1 = `${import.meta.env.BASE_URL}promo-1.jpg`;
  const promo2 = `${import.meta.env.BASE_URL}promo-2.jpg`;
  const promo3 = `${import.meta.env.BASE_URL}promo-3.jpg`;

  // Inline auth state
  const [authTab, setAuthTab] = useState<'register' | 'login'>('register');
  const [error, setError] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');

  const [ownerName, setOwnerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyType, setCompanyType] = useState<OrganizationType>('agency');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [charterAccepted, setCharterAccepted] = useState(false);

  const handleInlineLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await loginMember(loginEmail, loginPass);
    if (!res.ok) setError(res.error ?? 'Identifiants invalides.');
    else {
      setError('');
      onEnterApp();
    }
  };

  const handleInlineRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await registerMember({
      email: regEmail,
      password: regPass,
      ownerName,
      companyName,
      companyType,
      country: country || 'International',
      city: city || 'Ville principale',
      charterAccepted,
    });
    if (!res.ok) setError(res.error ?? 'Erreur lors de la création du compte.');
    else {
      setError('');
      onEnterApp();
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Navbar (White dominant, clean logo without extra pill) */}
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-24 sm:h-28">
          <img src={logoUrl} alt="OpenTourismPMS" className="h-20 sm:h-24 w-auto object-contain" />

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setLanguage(state.language === 'fr' ? 'en' : 'fr')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              {state.language === 'fr' ? 'FR | EN' : 'EN | FR'}
            </button>
            <a
              href="#espace-membre"
              className="hidden sm:flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <UserPlus className="h-3.5 w-3.5 text-[#0891B2]" /> Connexion / Inscription
            </a>
            <button
              onClick={onStartDemo}
              className="flex items-center gap-1.5 rounded-xl bg-[#F97316] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#ea580c] shadow-xs"
            >
              <Play className="h-3.5 w-3.5" /> Démo
            </button>
            <button
              onClick={onEnterApp}
              className="flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0e7490] shadow-xs"
            >
              Ouvrir le PMS <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section with Hero Product Screenshot */}
      <section className="bg-gradient-to-b from-white via-cyan-50/30 to-white border-b border-slate-100 pt-12 pb-16 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3.5 py-1 text-xs font-semibold text-[#EA580C] border border-orange-200">
            <Sparkles className="h-3.5 w-3.5" /> Plateforme Tout-en-Un · Tourisme, Loisirs & Formation
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-slate-900">
            Pilotez votre activité <span className="text-[#0891B2]">touristique</span> en toute{' '}
            <span className="text-[#F97316]">simplicité</span>
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
            Réservations, visites, circuits, billetterie QR, CRM clients, facturation modulaire et gestion d’équipe —
            accessible gratuitement en ligne pour les acteurs du tourisme et les écoles.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              onClick={onStartDemo}
              className="flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 text-sm font-bold text-white hover:bg-[#ea580c] transition shadow-md"
            >
              <Play className="h-4 w-4" /> Lancer la Démo interactive
            </button>
            {isAuthenticated && (
              <button
                onClick={onEnterApp}
                className="flex items-center gap-2 rounded-xl bg-[#0891B2] px-6 py-3 text-sm font-bold text-white hover:bg-[#0e7490] transition shadow-md"
              >
                Accéder à {currentMember.companyName} <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <a
              href="#espace-membre"
              className="flex items-center gap-2 rounded-xl border border-[#0891B2] bg-white px-6 py-3 text-sm font-semibold text-[#0891B2] hover:bg-cyan-50 transition"
            >
              <UserPlus className="h-4 w-4" /> Créer mon compte gratuit
            </a>
          </div>

          {/* Hero Product Screenshot */}
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-2 sm:p-3 shadow-xl">
            <img
              src={promo1}
              alt="Aperçu Tableau de bord et Réservations OpenTourismPMS"
              className="w-full rounded-xl object-cover border border-slate-100"
            />
          </div>
        </div>
      </section>

      {/* Promotional Showcase 1: Ticketing & Tour Builder */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-lg bg-cyan-50 px-3 py-1 text-xs font-bold text-[#0891B2]">
              Billetterie QR & Rentabilité Circuits
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
              Vendez vos billets et calculez vos marges en un coup d’œil
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Émettez des billets avec QR code scannable, suivez vos encaissements (Espèces, Carte, Mobile Money) et
              construisez des circuits rentables avec calcul automatique du seuil de rentabilité.
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#0891B2] shrink-0" /> Facturation modulaire (TVA, frais de
                dossier, acomptes)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#0891B2] shrink-0" /> Contrôle d’accès QR & clôture de caisse
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#0891B2] shrink-0" /> Double devise automatique (FCFA / EUR)
              </li>
            </ul>
          </div>
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
            <img
              src={promo2}
              alt="Billetterie QR et Calculateur de marge OpenTourismPMS"
              className="w-full rounded-xl object-cover border border-slate-100"
            />
          </div>
        </div>

        {/* Promotional Showcase 2: Multi-Projects, Team Permissions & GDS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 order-2 lg:order-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
            <img
              src={promo3}
              alt="Gestion multi-projets, équipe et Terminal GDS Amadeus"
              className="w-full rounded-xl object-cover border border-slate-100"
            />
          </div>
          <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-lg bg-orange-50 px-3 py-1 text-xs font-bold text-[#EA580C]">
              Multi-Projets, Équipe & CRM Clients
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
              Un seul compte pour gérer tous vos établissements et vos équipes
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Créez autant de projets que nécessaire (offices de tourisme, parcs, musées, agences), déléguez des accès
              précis à votre personnel et fidélisez vos visiteurs grâce au CRM intégré.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <Building2 className="h-4 w-4 text-[#0891B2] mb-1" />
                <div className="text-xs font-bold text-slate-900">100 % Personnalisable</div>
                <div className="text-[11px] text-slate-500">Tarifs, créneaux & billets</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <GraduationCap className="h-4 w-4 text-[#F97316] mb-1" />
                <div className="text-xs font-bold text-slate-900">Parcours Pédagogique</div>
                <div className="text-[11px] text-slate-500">6 niveaux & 22 scénarios</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Inline Member Login / Signup Section (Replaces Charter Banner) */}
      <section id="espace-membre" className="bg-slate-50 border-t border-slate-200 py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Démarrez votre espace OpenTourismPMS gratuit
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Créez votre compte entreprise en 30 secondes ou connectez-vous à vos projets sauvegardés.
              </p>
            </div>
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setError('');
                }}
                className={`rounded-lg px-3.5 py-1.5 transition ${
                  authTab === 'register' ? 'bg-white text-[#0891B2] shadow-xs' : 'text-slate-600'
                }`}
              >
                Créer un compte
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setError('');
                }}
                className={`rounded-lg px-3.5 py-1.5 transition ${
                  authTab === 'login' ? 'bg-white text-[#0891B2] shadow-xs' : 'text-slate-600'
                }`}
              >
                Se connecter
              </button>
            </div>
          </div>

          <div className="p-6">
            {error && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            {authTab === 'login' ? (
              <form onSubmit={handleInlineLogin} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Email professionnel</label>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="vous@entreprise.com"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Mot de passe</label>
                    <input
                      type="password"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0891B2] py-3 text-sm font-bold text-white hover:bg-[#0e7490]"
                >
                  <Lock className="h-4 w-4" /> Accéder à mes projets
                </button>
              </form>
            ) : (
              <form onSubmit={handleInlineRegister} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Nom & Prénom</label>
                    <input
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="Ex: Marie Martin"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Nom de l’entreprise</label>
                    <input
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Ex: Office de Tourisme..."
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Secteur</label>
                    <select
                      value={companyType}
                      onChange={(e) => setCompanyType(e.target.value as OrganizationType)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="agency">Office de tourisme / Agence réceptive</option>
                      <option value="park">Parc naturel / Site touristique</option>
                      <option value="museum">Musée / Centre culturel</option>
                      <option value="cruise">Croisière / Excursions</option>
                      <option value="resort">Domaine de loisirs / Station</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Ville</label>
                      <input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Ville"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Pays</label>
                      <input
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="Pays"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="direction@entreprise.com"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Mot de passe (8+ car., Maj, Chiffre, Spécial)
                    </label>
                    <input
                      type="password"
                      value={regPass}
                      onChange={(e) => setRegPass(e.target.value)}
                      placeholder="Ex: Tourisme2026@"
                      minLength={8}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      required
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={charterAccepted}
                    onChange={(e) => setCharterAccepted(e.target.checked)}
                    className="mt-0.5 rounded text-[#0891B2]"
                    required
                  />
                  <span>
                    J’accepte les{' '}
                    <button
                      type="button"
                      onClick={() => setAuthModalOpen(true)}
                      className="font-semibold text-[#0891B2] underline"
                    >
                      conditions d’utilisation et le partage des statistiques agrégées
                    </button>{' '}
                    avec le propriétaire du site.
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white hover:bg-[#ea580c] shadow-sm"
                >
                  <ShieldCheck className="h-4 w-4" /> Créer mon espace gratuit maintenant
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-5 px-4 text-center text-xs text-slate-500">
        OpenTourismPMS · Plateforme Tourisme, Loisirs & Formation
      </footer>
    </div>
  );
};

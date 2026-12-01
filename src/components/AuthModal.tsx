import React, { useState } from 'react';
import { Building2, FileCheck2, Lock, LogOut, ShieldCheck, UserPlus, X } from 'lucide-react';
import { usePms } from '../store/PmsContext';
import type { OrganizationType } from '../types/pms';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setAuthModalOpen,
    currentMember,
    isAuthenticated,
    loginMember,
    registerMember,
    logoutMember,
  } = usePms();

  const [tab, setTab] = useState<'login' | 'register'>('register');
  const [error, setError] = useState('');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // Register state
  const [ownerName, setOwnerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyType, setCompanyType] = useState<OrganizationType>('agency');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [charterAccepted, setCharterAccepted] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await loginMember(loginEmail, loginPass);
    if (!res.ok) setError(res.error ?? 'Erreur de connexion');
    else {
      setError('');
      setLoginPass('');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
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
    if (!res.ok) setError(res.error ?? 'Erreur d’inscription');
    else {
      setError('');
      setRegPass('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between bg-[#0F4C5C] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold">Espace Membre OpenTourismPMS</h2>
              <p className="text-xs text-teal-200">
                {isAuthenticated
                  ? `Connecté : ${currentMember.companyName} (${currentMember.ownerName})`
                  : 'Connectez-vous ou créez votre espace entreprise gratuit'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                onClick={() => {
                  logoutMember();
                  setAuthModalOpen(false);
                }}
                className="flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <LogOut className="h-3.5 w-3.5" /> Déconnexion
              </button>
            )}
            <button
              onClick={() => setAuthModalOpen(false)}
              className="rounded-lg p-1.5 text-teal-100 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 px-6 pt-3 gap-4 text-sm font-semibold">
          <button
            onClick={() => {
              setTab('register');
              setError('');
            }}
            className={`pb-2.5 border-b-2 transition flex items-center gap-1.5 ${
              tab === 'register'
                ? 'border-[#0F4C5C] text-[#0F4C5C]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserPlus className="h-4 w-4" /> Créer un compte entreprise gratuit
          </button>
          <button
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`pb-2.5 border-b-2 transition flex items-center gap-1.5 ${
              tab === 'login'
                ? 'border-[#0F4C5C] text-[#0F4C5C]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Lock className="h-4 w-4" /> Se connecter
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email professionnel</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="vous@votre-entreprise.com"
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
              <button
                type="submit"
                className="w-full rounded-xl bg-[#0F4C5C] py-2.5 text-sm font-semibold text-white hover:bg-[#0b3a47]"
              >
                Accéder à mon espace PMS
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Nom & Prénom du gérant</label>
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
                    placeholder="Ex: Office de Tourisme / Hôtel..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Type d’activité</label>
                  <select
                    value={companyType}
                    onChange={(e) => setCompanyType(e.target.value as OrganizationType)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="agency">Agence réceptive / Office de tourisme</option>
                    <option value="resort">Hôtel / Écolodge / Station</option>
                    <option value="park">Parc naturel / Site touristique</option>
                    <option value="museum">Musée / Centre culturel</option>
                    <option value="cruise">Croisière / Excursions fluviales</option>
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
                    placeholder="direction@mon-entreprise.com"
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

              {/* Charte OpenTourismPMS */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                  <FileCheck2 className="h-4 w-4 text-amber-600" />
                  Charte d’Utilisation & de Partage des Statistiques — OpenTourismPMS
                </div>
                <div className="h-24 overflow-y-auto rounded-lg bg-white p-3 text-[11px] text-slate-700 leading-relaxed border border-amber-100 space-y-1.5">
                  <p>
                    <strong>1. Accès libre et open-source :</strong> OpenTourismPMS est mis à disposition gratuitement
                    pour les professionnels du tourisme, de l’hôtellerie et les établissements de formation.
                  </p>
                  <p>
                    <strong>2. Partage des statistiques avec le propriétaire du site :</strong> En contrepartie de la
                    mise à disposition gratuite de cet outil en ligne, le membre accepte expressément que ses{' '}
                    <strong>statistiques d’utilisation et d’activité</strong> soient collectées et consultables par
                    l’administrateur / propriétaire de la plateforme : nombre de chambres et prestations réservées,
                    chiffre d’affaires généré, volume d’éléments vendus, modules utilisés et fréquence d’usage.
                  </p>
                  <p>
                    <strong>3. Finalité et confidentialité :</strong> Ces statistiques servent exclusivement au pilotage
                    de la plateforme et à l’amélioration continue d’OpenTourismPMS. Le membre conserve l’entière
                    propriété de ses fichiers clients et paramètres internes.
                  </p>
                </div>
                <label className="flex items-start gap-2 text-xs font-semibold text-slate-800 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={charterAccepted}
                    onChange={(e) => setCharterAccepted(e.target.checked)}
                    className="mt-0.5 rounded text-[#0F4C5C]"
                    required
                  />
                  <span>
                    J’ai lu et j’accepte la Charte OpenTourismPMS, notamment le partage de mes statistiques
                    d’utilisation (chambres réservées, CA, ventes) avec le propriétaire du site.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0F4C5C] py-2.5 text-sm font-semibold text-white hover:bg-[#0b3a47]"
              >
                <ShieldCheck className="h-4 w-4" /> Créer mon espace PMS gratuit
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

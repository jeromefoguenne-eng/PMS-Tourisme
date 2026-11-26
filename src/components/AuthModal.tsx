import React, { useState } from 'react';
import { Building2, CheckCircle2, FileCheck2, Lock, ShieldCheck, UserPlus, X } from 'lucide-react';
import { usePms } from '../store/PmsContext';
import type { OrganizationType } from '../types/pms';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setAuthModalOpen,
    members,
    currentMember,
    loginMember,
    registerMember,
    switchAccount,
  } = usePms();

  const [tab, setTab] = useState<'login' | 'register'>('register');
  const [error, setError] = useState('');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // Register state
  const [ownerName, setOwnerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyType, setCompanyType] = useState<OrganizationType>('resort');
  const [country, setCountry] = useState('Bénin');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [charterAccepted, setCharterAccepted] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await loginMember(loginEmail, loginPass);
    if (!res.ok) setError(res.error ?? 'Erreur de connexion');
    else setError('');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await registerMember({
      email: regEmail,
      password: regPass,
      ownerName,
      companyName,
      companyType,
      country,
      charterAccepted,
    });
    if (!res.ok) setError(res.error ?? 'Erreur d’inscription');
    else setError('');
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
                Connecté actuellement : <strong>{currentMember.companyName}</strong> ({currentMember.ownerName})
              </p>
            </div>
          </div>
          <button
            onClick={() => setAuthModalOpen(false)}
            className="rounded-lg p-1.5 text-teal-100 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Demo Account Switcher */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3">
          <div className="text-[11px] font-bold uppercase text-slate-500 mb-2">
            Changement rapide d’espace sauvegardé ({members.length} comptes) :
          </div>
          <div className="flex flex-wrap gap-2">
            {members.map((m) => (
              <button
                key={m.id}
                onClick={() => switchAccount(m.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition ${
                  currentMember.id === m.id
                    ? 'bg-[#0F4C5C] text-white border-[#0F4C5C]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#0F4C5C]'
                }`}
              >
                {m.role === 'admin' ? '👑 ' : '🏢 '}
                {m.companyName}
              </button>
            ))}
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
                  placeholder="contact@beninevasion.bj"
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
                  placeholder="••••••"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  required
                />
              </div>
              <div className="text-[11px] text-slate-400">
                Comptes démo : <code>contact@beninevasion.bj</code> (mdp: <code>demo</code>) ou{' '}
                <code>admin@opentourismpms.org</code> (mdp: <code>admin</code>).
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
                    placeholder="Ex: Nadine Houngbédji"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Nom de l’entreprise</label>
                  <input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Ex: Hôtel Le Palmier Grand-Popo"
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
                    <option value="resort">Hôtel / Écolodge / Station</option>
                    <option value="agency">Agence réceptive / Tour-opérateur</option>
                    <option value="park">Parc naturel / Site touristique</option>
                    <option value="museum">Musée / Centre culturel</option>
                    <option value="cruise">Croisière / Excursions fluviales</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Pays</label>
                  <input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    required
                  />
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
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Mot de passe</label>
                  <input
                    type="password"
                    value={regPass}
                    onChange={(e) => setRegPass(e.target.value)}
                    placeholder="Minimum 4 caractères"
                    minLength={4}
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
                <div className="h-28 overflow-y-auto rounded-lg bg-white p-3 text-[11px] text-slate-700 leading-relaxed border border-amber-100 space-y-1.5">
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
                    de la plateforme, aux études sectorielles/pédagogiques et à l’amélioration continue d’OpenTourismPMS.
                    Le membre conserve l’entière propriété de ses fichiers clients et paramètres internes.
                  </p>
                  <p>
                    <strong>4. Sauvegarde :</strong> Chaque membre dispose d’un espace isolé et peut à tout moment
                    exporter ses données au format JSON ou CSV.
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

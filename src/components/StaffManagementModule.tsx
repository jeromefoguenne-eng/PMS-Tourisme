import React, { useState } from 'react';
import { Eye, KeyRound, Shield, Trash2, UserCheck, UserPlus, Users } from 'lucide-react';
import { usePms } from '../store/PmsContext';
import type { ModuleId } from '../types/pms';

const ASSIGNABLE_MODULES: { id: ModuleId; label: string; desc: string }[] = [
  { id: 'dashboard', label: 'Tableau de bord', desc: 'Vue globale & KPIs' },
  { id: 'catalog', label: 'Facturation & Paramètres', desc: 'Tarifs, TVA, facturation modulaire' },
  { id: 'reservations', label: 'Réservations & Timeline', desc: 'Ventes, devis, factures PDF' },
  { id: 'crm', label: 'CRM Clients & Fidélité', desc: 'Coordonnées & campagnes promo' },
  { id: 'circuits', label: 'Circuits & Forfaits', desc: 'Devis circuits & marges' },
  { id: 'tourism_info', label: 'Office de Tourisme', desc: 'Fiches destination & itinéraires' },
  { id: 'ticketing', label: 'Billetterie QR & Caisse', desc: 'Vente billets & clôture caisse' },
  { id: 'gds', label: 'Terminal GDS', desc: 'Commandes vols & PNR' },
  { id: 'reports', label: 'Pilotage & Rapports', desc: 'CA, commissions & exports' },
];

export const StaffManagementModule: React.FC = () => {
  const {
    state,
    activeStaff,
    createStaffAccount,
    updateStaffPermissions,
    toggleStaffActive,
    removeStaffMember,
    impersonateStaff,
  } = usePms();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [jobTitle, setJobTitle] = useState('Chargé(e) de Facturation');
  const [allowedModules, setAllowedModules] = useState<ModuleId[]>(['reservations', 'catalog']);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const toggleModule = (mod: ModuleId) => {
    setAllowedModules((prev) => (prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]));
  };

  const applyPreset = (preset: 'billing' | 'frontdesk' | 'ticketing' | 'manager') => {
    if (preset === 'billing') {
      setJobTitle('Responsable Facturation');
      setAllowedModules(['catalog', 'reservations', 'reports']);
    } else if (preset === 'frontdesk') {
      setJobTitle('Agent d’accueil & Réservations');
      setAllowedModules(['dashboard', 'reservations', 'crm', 'tourism_info']);
    } else if (preset === 'ticketing') {
      setJobTitle('Agent Billetterie & Caisse');
      setAllowedModules(['ticketing', 'tourism_info']);
    } else {
      setJobTitle('Manager Adjoint');
      setAllowedModules(ASSIGNABLE_MODULES.map((m) => m.id));
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const res = await createStaffAccount({
      name,
      email,
      password,
      jobTitle,
      allowedModules,
    });
    if (!res.ok) {
      setError(res.error ?? 'Impossible de créer le compte employé.');
    } else {
      setSuccess(`Compte créé pour ${name} (${email}). L’employé peut désormais se connecter avec son propre e-mail et mot de passe.`);
      setName('');
      setEmail('');
      setPassword('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Users className="h-6 w-6 text-[#0891B2]" /> Gestion du Personnel & Accès ({state.organization.name})
        </h1>
        <p className="text-sm text-slate-500">
          Créez des comptes individuels pour vos collaborateurs : ils se connectent avec leurs propres identifiants et
          n’accèdent qu’aux modules que vous autorisez.
        </p>
      </div>

      {activeStaff && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <span>
            <strong>Mode Test Personnel actif :</strong> Aperçu des droits de <strong>{activeStaff.name}</strong> (
            {activeStaff.jobTitle}).
          </span>
          <button
            onClick={() => impersonateStaff(null)}
            className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
          >
            Revenir en mode Patron
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left 5 cols: Create real staff account */}
        <form
          onSubmit={handleCreate}
          className="xl:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4 h-fit"
        >
          <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-[#0891B2]" /> Créer un compte collaborateur
          </h2>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              {success}
            </div>
          )}

          {/* Quick Role Presets */}
          <div>
            <div className="text-[11px] font-bold text-slate-500 mb-1.5">Profils rapides :</div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset('billing')}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold hover:border-[#0891B2]"
              >
                Facturation uniquement
              </button>
              <button
                type="button"
                onClick={() => applyPreset('frontdesk')}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold hover:border-[#0891B2]"
              >
                Accueil & Réservations
              </button>
              <button
                type="button"
                onClick={() => applyPreset('ticketing')}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold hover:border-[#0891B2]"
              >
                Billetterie & Caisse
              </button>
              <button
                type="button"
                onClick={() => applyPreset('manager')}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold hover:border-[#0891B2]"
              >
                Manager complet
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nom & Prénom</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Lucas Bernard"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Poste / Fonction</label>
              <input
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">E-mail de connexion</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="lucas@mon-entreprise.com"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Mot de passe (8+ car., Maj, Chiffre, Spécial)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ex: Staff2026@"
                minLength={8}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                required
              />
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5 text-[#0891B2]" /> Modules autorisés pour cet employé :
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ASSIGNABLE_MODULES.map((m) => (
                <label
                  key={m.id}
                  className={`flex items-start gap-2 rounded-xl border p-2.5 text-xs cursor-pointer transition ${
                    allowedModules.includes(m.id) ? 'border-[#0891B2] bg-cyan-50/40' : 'border-slate-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={allowedModules.includes(m.id)}
                    onChange={() => toggleModule(m.id)}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="font-semibold text-slate-900">{m.label}</div>
                    <div className="text-[10px] text-slate-500">{m.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#0891B2] py-2.5 text-xs font-bold text-white hover:bg-[#0e7490]"
          >
            Créer le compte employé & Accorder les accès
          </button>
        </form>

        {/* Right 7 cols: Staff Directory & Live Permission Editor */}
        <div className="xl:col-span-7 space-y-3">
          {state.staff.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-400">
              Aucun membre du personnel inscrit sur ce projet. Créez un compte collaborateur à gauche pour lui donner un
              accès ciblé (ex: Facturation uniquement, Billetterie, ou Réservations).
            </div>
          ) : (
            state.staff.map((st) => (
              <div key={st.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      {st.name}
                      <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-[10px] font-bold text-[#0891B2]">
                        {st.jobTitle}
                      </span>
                      {!st.active && (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                          Suspendu
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">{st.email}</div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => impersonateStaff(activeStaff?.id === st.id ? null : st.id)}
                      className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {activeStaff?.id === st.id ? 'Quitter aperçu' : 'Tester vue'}
                    </button>
                    <button
                      onClick={() => toggleStaffActive(st.id)}
                      className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      {st.active ? 'Suspendre' : 'Activer'}
                    </button>
                    <button
                      onClick={() => removeStaffMember(st.id)}
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mb-2">
                    <Shield className="h-3.5 w-3.5 text-[#0891B2]" /> Permissions actives (cliquez pour modifier) :
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ASSIGNABLE_MODULES.map((m) => {
                      const has = st.allowedModules.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            const next = has
                              ? st.allowedModules.filter((x) => x !== m.id)
                              : [...st.allowedModules, m.id];
                            updateStaffPermissions(st.id, next);
                          }}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                            has ? 'bg-[#0891B2] text-white' : 'bg-slate-100 text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

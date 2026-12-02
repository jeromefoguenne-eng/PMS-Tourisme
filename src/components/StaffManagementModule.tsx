import React, { useState } from 'react';
import { Copy, Eye, KeyRound, Mail, Shield, Trash2, UserCheck, UserPlus, Users } from 'lucide-react';
import { usePms } from '../store/PmsContext';
import type { ModuleId } from '../types/pms';

const ASSIGNABLE_MODULES: { id: ModuleId; label: string; desc: string }[] = [
  { id: 'dashboard', label: 'Tableau de bord', desc: 'Vue globale & KPIs' },
  { id: 'catalog', label: 'Facturation & Paramètres', desc: 'Tarifs, TVA, facturation modulaire' },
  { id: 'reservations', label: 'Réservations & Timeline', desc: 'Ventes, devis, factures PDF' },
  { id: 'crm', label: 'CRM Clients & Fidélité', desc: 'Coordonnées & campagnes promo' },
  { id: 'circuits', label: 'Circuits & Forfaits', desc: 'Devis circuits & marges' },
  { id: 'tourism_info', label: 'Office de Tourisme', desc: 'Fiches destination & brochures' },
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
  const [jobTitle, setJobTitle] = useState('Chargé(e) de Facturation');
  const [allowedModules, setAllowedModules] = useState<ModuleId[]>(['reservations', 'catalog']);
  const [error, setError] = useState('');
  const [lastInvite, setLastInvite] = useState<{ name: string; email: string; token: string; link: string } | null>(
    null
  );
  const [copied, setCopied] = useState(false);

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

  const buildInviteLink = (empEmail: string, token: string) => {
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?invite=${encodeURIComponent(token)}&email=${encodeURIComponent(empEmail)}`;
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLastInvite(null);
    const res = await createStaffAccount({
      name,
      email,
      jobTitle,
      allowedModules,
    });
    if (!res.ok) {
      setError(res.error ?? 'Impossible de créer l’invitation.');
    } else {
      const token = res.inviteToken ?? '';
      setLastInvite({
        name,
        email,
        token,
        link: buildInviteLink(email, token),
      });
      setName('');
      setEmail('');
    }
  };

  const copyInviteText = (empName: string, empEmail: string, token: string) => {
    const link = buildInviteLink(empEmail, token);
    const text = `Bonjour ${empName},\nVous êtes invité(e) à rejoindre "${state.organization.name}" sur OpenTourismPMS.\nCliquez sur ce lien pour définir votre mot de passe : ${link}\n(Code d'invitation : ${token})`;
    void navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Users className="h-6 w-6 text-[#0891B2]" /> Gestion du Personnel & Invitations ({state.organization.name})
        </h1>
        <p className="text-sm text-slate-500">
          Invitez vos collaborateurs par e-mail : ils définissent eux-mêmes leur mot de passe et n’accèdent qu’aux
          modules que vous autorisez.
        </p>
      </div>

      {activeStaff && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-300 bg-orange-50 px-4 py-3 text-xs text-orange-950">
          <span>
            <strong>Mode Test Personnel actif :</strong> Aperçu des droits de <strong>{activeStaff.name}</strong> (
            {activeStaff.jobTitle}).
          </span>
          <button
            onClick={() => impersonateStaff(null)}
            className="rounded-lg bg-[#F97316] px-4 py-1.5 font-bold text-white hover:bg-[#ea580c]"
          >
            ← Revenir en interface normale (Patron)
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left 5 cols: Invite staff member */}
        <form
          onSubmit={handleCreate}
          className="xl:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4 h-fit"
        >
          <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-[#0891B2]" /> Inviter un membre du personnel
          </h2>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {lastInvite && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900 space-y-2">
              <div className="font-bold">
                Invitation prête pour {lastInvite.name} ({lastInvite.email})
              </div>
              <div className="font-mono text-[11px] bg-white px-2.5 py-1.5 rounded border border-emerald-200">
                Code : <strong>{lastInvite.token}</strong>
              </div>
              <p className="text-[11px] text-emerald-800">
                Envoyez cette invitation à l’employé pour qu’il définisse lui-même son mot de passe :
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => copyInviteText(lastInvite.name, lastInvite.email, lastInvite.token)}
                  className="flex items-center gap-1 rounded-lg bg-white border border-emerald-300 px-2.5 py-1.5 font-semibold text-emerald-800"
                >
                  <Copy className="h-3.5 w-3.5" /> {copied ? 'Copié !' : 'Copier l’invitation'}
                </button>
                <a
                  href={`mailto:${encodeURIComponent(lastInvite.email)}?subject=${encodeURIComponent(
                    `Invitation OpenTourismPMS — ${state.organization.name}`
                  )}&body=${encodeURIComponent(
                    `Bonjour ${lastInvite.name},\n\nVous êtes invité(e) à rejoindre l'espace "${state.organization.name}" sur OpenTourismPMS.\n\nCliquez sur ce lien pour définir votre mot de passe et accéder à vos modules :\n${lastInvite.link}\n\nCode d'invitation : ${lastInvite.token}`
                  )}`}
                  className="flex items-center gap-1 rounded-lg bg-[#0891B2] px-3 py-1.5 font-semibold text-white"
                >
                  <Mail className="h-3.5 w-3.5" /> Envoyer l’invitation par mail
                </a>
              </div>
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

          <div className="space-y-3">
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
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                E-mail de connexion de l’employé
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="lucas@mon-entreprise.com"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                required
              />
              <p className="mt-1 text-[11px] text-slate-400">
                L’employé recevra une invitation pour choisir lui-même son mot de passe.
              </p>
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5 text-[#0891B2]" /> Modules autorisés :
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
            Créer le compte & Générer l’invitation
          </button>
        </form>

        {/* Right 7 cols: Staff Directory & Live Permission Editor */}
        <div className="xl:col-span-7 space-y-3">
          {state.staff.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-400">
              Aucun membre du personnel invité sur ce projet. Créez une invitation à gauche pour accorder des accès
              ciblés (ex: Facturation uniquement, Billetterie, ou Réservations).
            </div>
          ) : (
            state.staff.map((st) => (
              <div key={st.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-slate-900 flex items-center gap-2 flex-wrap">
                      {st.name}
                      <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-[10px] font-bold text-[#0891B2]">
                        {st.jobTitle}
                      </span>
                      {!st.passwordSet && st.inviteToken && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          En attente mot de passe ({st.inviteToken})
                        </span>
                      )}
                      {!st.active && (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                          Suspendu
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">{st.email}</div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {!st.passwordSet && st.inviteToken && (
                      <button
                        onClick={() => copyInviteText(st.name, st.email, st.inviteToken!)}
                        className="flex items-center gap-1 rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 py-1.5 text-xs font-semibold text-[#0891B2]"
                      >
                        <Copy className="h-3.5 w-3.5" /> Copier lien
                      </button>
                    )}
                    <button
                      onClick={() => impersonateStaff(activeStaff?.id === st.id ? null : st.id)}
                      className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {activeStaff?.id === st.id ? 'Quitter vue' : 'Tester vue'}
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
                    <Shield className="h-3.5 w-3.5 text-[#0891B2]" /> Permissions actives :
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

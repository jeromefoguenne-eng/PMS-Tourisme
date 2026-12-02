import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Eye,
  FolderPlus,
  Settings,
  Shield,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { usePms } from '../store/PmsContext';
import type { ModuleId, OrganizationType } from '../types/pms';

const ASSIGNABLE_MODULES: { id: ModuleId; label: string }[] = [
  { id: 'dashboard', label: 'Tableau de bord' },
  { id: 'catalog', label: 'Catalogue, Tarifs & Facturation' },
  { id: 'reservations', label: 'Réservations' },
  { id: 'crm', label: 'CRM Clients & Fidélité' },
  { id: 'circuits', label: 'Circuits & Forfaits' },
  { id: 'tourism_info', label: 'Office de Tourisme' },
  { id: 'ticketing', label: 'Billetterie & Caisse' },
  { id: 'gds', label: 'Terminal GDS' },
  { id: 'reports', label: 'Pilotage & Rapports' },
];

export const ProjectsHubView: React.FC = () => {
  const {
    state,
    currentMember,
    projects,
    activeProjectId,
    activeStaff,
    createProject,
    selectProject,
    deleteProject,
    addStaffMember,
    updateStaffPermissions,
    toggleStaffActive,
    removeStaffMember,
    impersonateStaff,
    setActiveModule,
  } = usePms();

  // New project form
  const [projName, setProjName] = useState('');
  const [projType, setProjType] = useState<OrganizationType>('agency');
  const [projCity, setProjCity] = useState('');
  const [projCountry, setProjCountry] = useState(currentMember.country);
  const [projCurrency, setProjCurrency] = useState(state.currencyDisplay);

  // New staff form
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffTitle, setStaffTitle] = useState('Agent d’accueil & Réservations');
  const [staffModules, setStaffModules] = useState<ModuleId[]>(['dashboard', 'reservations', 'ticketing', 'tourism_info']);

  // Onboarding guide state
  const [showGuide, setShowGuide] = useState(true);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const toggleGuideStep = (stepNum: number, targetModule?: ModuleId) => {
    setCompletedSteps((prev) => (prev.includes(stepNum) ? prev : [...prev, stepNum]));
    if (targetModule) setActiveModule(targetModule);
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return;
    createProject(projName.trim(), projType, projCity.trim() || 'Ville principale', projCountry.trim() || 'International', projCurrency);
    setProjName('');
    setProjCity('');
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffEmail.trim()) return;
    addStaffMember({
      name: staffName.trim(),
      email: staffEmail.trim(),
      jobTitle: staffTitle.trim(),
      allowedModules: staffModules.length > 0 ? staffModules : ['dashboard'],
      active: true,
    });
    setStaffName('');
    setStaffEmail('');
  };

  const toggleNewStaffModule = (mod: ModuleId) => {
    setStaffModules((prev) => (prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]));
  };

  const guideSteps = [
    {
      num: 1,
      title: '1. Créer ou configurer votre projet',
      desc: 'Définissez le nom de votre établissement, votre ville, vos taxes et vos mentions de facturation.',
      actionLabel: 'Paramétrer le projet',
      target: 'catalog' as ModuleId,
    },
    {
      num: 2,
      title: '2. Personnaliser tarifs, activités & billetterie',
      desc: 'Ajoutez vos propres visites, activités, circuits ou billets, modifiez les prix et vos créneaux horaires.',
      actionLabel: 'Modifier le catalogue',
      target: 'catalog' as ModuleId,
    },
    {
      num: 3,
      title: '3. Ajouter votre personnel & leurs accès',
      desc: 'Invitez vos agents (accueil, caisse, billetterie) et cochez uniquement les modules qu’ils peuvent utiliser.',
      actionLabel: 'Gérer ci-dessous',
      target: undefined,
    },
    {
      num: 4,
      title: '4. Gérer une réservation & Facture PDF',
      desc: 'Enregistrez une réservation, encaissez et générez automatiquement le voucher QR et la facture.',
      actionLabel: 'Ouvrir Réservations',
      target: 'reservations' as ModuleId,
    },
    {
      num: 5,
      title: '5. Suivre la caisse & les rapports',
      desc: 'Consultez votre chiffre d’affaires, votre taux de remplissage et exportez vos données en CSV/PDF.',
      actionLabel: 'Voir Rapports',
      target: 'reports' as ModuleId,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Espace Membre — Mes Projets & Équipe
          </h1>
          <p className="text-sm text-slate-500">
            Bienvenue <strong>{currentMember.ownerName}</strong>. Créez plusieurs projets, personnalisez vos tarifs et
            gérez les accès de votre personnel.
          </p>
        </div>

        <button
          onClick={() => setShowGuide(!showGuide)}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0891B2] hover:bg-teal-50"
        >
          <BookOpen className="h-4 w-4" /> {showGuide ? 'Masquer le parcours guide' : 'Afficher le parcours guide'}
        </button>
      </div>

      {/* Impersonation Banner */}
      {activeStaff && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <span>
            <strong>Mode Test Personnel actif :</strong> Vous visualisez le PMS avec les accès restreints de{' '}
            <strong>{activeStaff.name}</strong> ({activeStaff.jobTitle}).
          </span>
          <button
            onClick={() => impersonateStaff(null)}
            className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
          >
            Revenir en mode Patron
          </button>
        </div>
      )}

      {/* Onboarding Quick Learning Path */}
      {showGuide && (
        <div className="rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50/70 to-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#0891B2] flex items-center gap-2">
                <BookOpen className="h-4 w-4" /> Parcours Rapide : Apprendre à utiliser OpenTourismPMS (5 étapes)
              </h2>
              <p className="text-xs text-slate-500">
                Suivez ces étapes pour adapter entièrement l’application à votre entreprise ou office de tourisme.
              </p>
            </div>
            <span className="rounded-full bg-[#0891B2] px-3 py-1 text-xs font-bold text-white">
              {completedSteps.length}/5 complétées
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {guideSteps.map((step) => {
              const done = completedSteps.includes(step.num);
              return (
                <div
                  key={step.num}
                  className={`rounded-xl border p-3.5 bg-white flex flex-col justify-between space-y-2 ${
                    done ? 'border-emerald-300 bg-emerald-50/30' : 'border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{step.title}</span>
                      {done && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">{step.desc}</p>
                  </div>
                  <button
                    onClick={() => toggleGuideStep(step.num, step.target)}
                    className="flex items-center justify-center gap-1 rounded-lg bg-slate-100 hover:bg-[#0891B2] hover:text-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition"
                  >
                    {step.actionLabel} <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Multi-Projects Section */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: List of Projects */}
        <div className="xl:col-span-7 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#0891B2]" /> Mes Projets ({projects.length})
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((p) => {
              const isActive = p.id === activeProjectId;
              return (
                <div
                  key={p.id}
                  className={`rounded-2xl border p-5 bg-white shadow-xs space-y-3 transition ${
                    isActive ? 'border-[#0891B2] ring-2 ring-[#0891B2]/15' : 'border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                        {p.type}
                      </span>
                      <h3 className="mt-1 font-bold text-slate-900">{p.name}</h3>
                      <div className="text-xs text-slate-500">
                        {p.city}, {p.country} · {p.staff.length} membre(s) d’équipe
                      </div>
                    </div>
                    {isActive && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        ACTIF
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                    {!isActive ? (
                      <button
                        onClick={() => selectProject(p.id)}
                        className="flex-1 rounded-xl bg-[#0891B2] py-1.5 text-xs font-semibold text-white hover:bg-[#0e7490]"
                      >
                        Ouvrir ce projet
                      </button>
                    ) : (
                      <button
                        onClick={() => setActiveModule('catalog')}
                        className="flex-1 flex items-center justify-center gap-1 rounded-xl border border-[#0891B2] py-1.5 text-xs font-semibold text-[#0891B2] hover:bg-teal-50"
                      >
                        <Settings className="h-3.5 w-3.5" /> Paramétrer tarifs & activités
                      </button>
                    )}

                    {projects.length > 1 && (
                      <button
                        onClick={() => {
                          if (window.confirm(`Supprimer définitivement le projet "${p.name}" ?`)) {
                            deleteProject(p.id);
                          }
                        }}
                        title="Supprimer ce projet"
                        className="rounded-xl border border-rose-200 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Create New Project */}
        <form
          onSubmit={handleCreateProject}
          className="xl:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3 h-fit"
        >
          <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
            <FolderPlus className="h-4 w-4 text-[#0891B2]" /> Créer un nouveau projet
          </h3>
          <p className="text-xs text-slate-500">
            Votre 1er projet inclut des données d’exemple. Tout nouveau projet créé ici démarre <strong>vierge</strong>{' '}
            et s’ouvre directement dans le module Paramétrage.
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nom du projet / établissement</label>
            <input
              value={projName}
              onChange={(e) => setProjName(e.target.value)}
              placeholder="Ex: Office de Tourisme Côte Sud"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Secteur d’activité</label>
            <select
              value={projType}
              onChange={(e) => setProjType(e.target.value as OrganizationType)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="agency">Office de tourisme / Agence réceptive</option>
              <option value="park">Parc de loisirs / Site naturel</option>
              <option value="museum">Musée / Monument</option>
              <option value="cruise">Croisière / Activités nautiques</option>
              <option value="resort">Domaine de loisirs / Station</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Ville</label>
              <input
                value={projCity}
                onChange={(e) => setProjCity(e.target.value)}
                placeholder="Ex: Lyon"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Pays</label>
              <input
                value={projCountry}
                onChange={(e) => setProjCountry(e.target.value)}
                placeholder="Ex: France"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Devise du projet</label>
            <select
              value={projCurrency}
              onChange={(e) => setProjCurrency(e.target.value as typeof projCurrency)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="EUR">EUR (€) — Euro</option>
              <option value="XOF">XOF (FCFA) — Franc CFA UEMOA</option>
              <option value="XAF">XAF (FCFA) — Franc CFA CEMAC</option>
              <option value="USD">USD ($) — Dollar US</option>
              <option value="GBP">GBP (£) — Livre Sterling</option>
              <option value="CAD">CAD (CA$) — Dollar Canadien</option>
              <option value="CHF">CHF — Franc Suisse</option>
              <option value="MAD">MAD — Dirham Marocain</option>
              <option value="TND">TND (DT) — Dinar Tunisien</option>
              <option value="JPY">JPY (¥) — Yen Japonais</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-[#0891B2] py-2.5 text-xs font-semibold text-white hover:bg-[#0e7490]"
          >
            + Créer et ouvrir ce projet
          </button>
        </form>
      </div>

      {/* Staff & Granular Permissions Management */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="font-bold text-slate-900 flex items-center gap-2 text-base">
              <Users className="h-5 w-5 text-[#0891B2]" /> Équipe & Permissions du Projet Actif ({state.organization.name})
            </h2>
            <p className="text-xs text-slate-500">
              Ajoutez les membres de votre personnel (accueil, billetterie, comptabilité) et choisissez précisément les
              modules auxquels ils ont accès.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Add Staff Form */}
          <form onSubmit={handleAddStaff} className="xl:col-span-5 space-y-3 rounded-xl bg-slate-50 p-4 border border-slate-200">
            <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
              <UserPlus className="h-4 w-4 text-[#0891B2]" /> Intégrer un membre du personnel
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="Nom & Prénom"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                required
              />
              <input
                type="email"
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                placeholder="Email professionnel"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                required
              />
            </div>
            <input
              value={staffTitle}
              onChange={(e) => setStaffTitle(e.target.value)}
              placeholder="Poste (ex: Agent d'accueil, Caissier, Manager...)"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <div>
              <div className="text-[11px] font-bold text-slate-600 mb-1.5">Accès autorisés :</div>
              <div className="grid grid-cols-2 gap-1.5">
                {ASSIGNABLE_MODULES.map((m) => (
                  <label key={m.id} className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={staffModules.includes(m.id)}
                      onChange={() => toggleNewStaffModule(m.id)}
                    />
                    {m.label}
                  </label>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0891B2] py-2 text-xs font-semibold text-white hover:bg-[#0e7490]"
            >
              Ajouter à l’équipe du projet
            </button>
          </form>

          {/* Staff List */}
          <div className="xl:col-span-7 space-y-3">
            {state.staff.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400">
                Aucun membre du personnel ajouté sur ce projet. Utilisez le formulaire à gauche pour déléguer des accès.
              </div>
            ) : (
              state.staff.map((st) => (
                <div key={st.id} className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                        {st.name}
                        <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-[#0891B2]">
                          {st.jobTitle}
                        </span>
                        {!st.active && (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                            Désactivé
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">{st.email}</div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => impersonateStaff(activeStaff?.id === st.id ? null : st.id)}
                        className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {activeStaff?.id === st.id ? 'Quitter vue' : 'Tester accès'}
                      </button>
                      <button
                        onClick={() => toggleStaffActive(st.id)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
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

                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mr-1">
                      <Shield className="h-3 w-3" /> Modules :
                    </span>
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
                          className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition ${
                            has ? 'bg-[#0891B2] text-white' : 'bg-slate-100 text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

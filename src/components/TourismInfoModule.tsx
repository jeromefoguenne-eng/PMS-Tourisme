import React, { useState } from 'react';
import { CloudSun, Compass, Image, MapPin, Plus, Printer, ShieldCheck, Trash2 } from 'lucide-react';
import { usePms } from '../store/PmsContext';
import type { DestinationSite } from '../types/pms';

export const TourismInfoModule: React.FC = () => {
  const { state, logAction, addDestination, deleteDestination } = usePms();
  const [selectedSiteIds, setSelectedSiteIds] = useState<string[]>(
    state.destinations[0] ? [state.destinations[0].id] : []
  );
  const [visitorName, setVisitorName] = useState('Visiteur / Groupe');
  const [generatedProgram, setGeneratedProgram] = useState(false);

  // Brochure Branding
  const [brochureLogo, setBrochureLogo] = useState(`${import.meta.env.BASE_URL}logo-opentourismpms.jpg`);
  const [brochureSlogan, setBrochureSlogan] = useState('Votre guide officiel de découverte & d’expériences');
  const [brochureContact, setBrochureContact] = useState(
    `${state.organization.billing.address || state.organization.city} · ${state.organization.billing.phone || ''}`
  );

  // New Destination Sheet Form
  const [showAddSite, setShowAddSite] = useState(false);
  const [sName, setSName] = useState('');
  const [sRegion, setSRegion] = useState(state.organization.country);
  const [sCategory, setSCategory] = useState<DestinationSite['category']>('culture');
  const [sSummary, setSSummary] = useState('');
  const [sWeather, setSWeather] = useState('24°C · Ensoleillé');
  const [sAccess, setSAccess] = useState('Accessible centre-ville & PMR');
  const [sTips, setSTips] = useState('');
  const [sHighlights, setSHighlights] = useState('Visite guidée, Panorama, Artisanat');

  const toggleSite = (id: string) => {
    setSelectedSiteIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCreateSite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim()) return;
    addDestination({
      name: sName.trim(),
      region: sRegion.trim() || state.organization.country,
      category: sCategory,
      summary: sSummary.trim() || 'Base documentaire personnalisée.',
      summaryEn: sSummary.trim() || 'Custom destination sheet.',
      bestSeason: 'Toute l’année',
      weather: sWeather,
      accessInfo: sAccess,
      practicalTips: sTips.trim() || 'Réservation conseillée.',
      highlights: sHighlights
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
    });
    setSName('');
    setSSummary('');
    setSTips('');
    setShowAddSite(false);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setBrochureLogo(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = () => {
    setGeneratedProgram(true);
    logAction('Génération brochure pro', `${visitorName} (${selectedSiteIds.length} étapes)`);
  };

  const chosenSites = state.destinations.filter((d) => selectedSiteIds.includes(d.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">4. Office de Tourisme & Bases Documentaires</h1>
          <p className="text-sm text-slate-500">
            Créez vos fiches destination personnalisées, ajoutez votre logo et éditez des brochures professionnelles.
          </p>
        </div>
        <button
          onClick={() => setShowAddSite(!showAddSite)}
          className="flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e7490]"
        >
          <Plus className="h-4 w-4" /> Nouvelle base documentaire
        </button>
      </div>

      {showAddSite && (
        <form
          onSubmit={handleCreateSite}
          className="rounded-2xl border border-cyan-200 bg-white p-5 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-3 no-print"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nom du site / fiche</label>
            <input
              value={sName}
              onChange={(e) => setSName(e.target.value)}
              placeholder="Ex: Musée d'Art Contemporain"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Région / Ville</label>
            <input
              value={sRegion}
              onChange={(e) => setSRegion(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Catégorie</label>
            <select
              value={sCategory}
              onChange={(e) => setSCategory(e.target.value as DestinationSite['category'])}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            >
              <option value="culture">Culture & Musée</option>
              <option value="heritage">Patrimoine</option>
              <option value="nature">Nature & Parc</option>
              <option value="beach">Littoral & Nautisme</option>
              <option value="gastronomy">Gastronomie</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Description / Résumé</label>
            <input
              value={sSummary}
              onChange={(e) => setSSummary(e.target.value)}
              placeholder="Présentation attractive pour vos visiteurs..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Points forts (séparés par virgule)</label>
            <input
              value={sHighlights}
              onChange={(e) => setSHighlights(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Météo / Saison</label>
            <input
              value={sWeather}
              onChange={(e) => setSWeather(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Accès & PMR</label>
            <input
              value={sAccess}
              onChange={(e) => setSAccess(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex items-end gap-2">
            <input
              value={sTips}
              onChange={(e) => setSTips(e.target.value)}
              placeholder="Conseils pratiques..."
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
            <button type="submit" className="rounded-lg bg-[#0891B2] px-4 py-2 text-xs font-semibold text-white">
              Ajouter
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Destination Sheets */}
        <div className="xl:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-4 no-print">
          {state.destinations.length === 0 ? (
            <div className="md:col-span-2 rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-400">
              Aucune base documentaire. Cliquez sur « + Nouvelle base documentaire » pour créer vos fiches.
            </div>
          ) : (
            state.destinations.map((site) => {
              const isSelected = selectedSiteIds.includes(site.id);
              return (
                <div
                  key={site.id}
                  className={`rounded-2xl border p-4 bg-white shadow-xs transition space-y-2.5 ${
                    isSelected ? 'border-[#0891B2] ring-1 ring-[#0891B2]/20' : 'border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-cyan-50 px-2.5 py-0.5 text-[10px] font-bold text-[#0891B2] uppercase">
                        {site.category}
                      </span>
                      <h3 className="mt-1 font-bold text-slate-900 text-sm">{site.name}</h3>
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3 w-3" /> {site.region}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleSite(site.id)}
                        className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                          isSelected ? 'bg-[#0891B2] text-white' : 'border border-slate-200 text-slate-600'
                        }`}
                      >
                        {isSelected ? 'Inclus' : '+ Brochure'}
                      </button>
                      <button
                        onClick={() => deleteDestination(site.id)}
                        className="rounded p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600">{site.summary}</p>
                  <div className="rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-700 space-y-1">
                    <div className="flex items-center gap-1">
                      <CloudSun className="h-3.5 w-3.5 text-[#F97316]" /> {site.weather}
                    </div>
                    <div className="flex items-center gap-1 text-emerald-800">
                      <ShieldCheck className="h-3.5 w-3.5" /> {site.practicalTips}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Custom Pro Brochure Builder */}
        <div className="xl:col-span-6 space-y-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4 no-print">
            <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <Compass className="h-4 w-4 text-[#0891B2]" /> Personnalisation de la Brochure Professionnelle
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Nom du visiteur / client</label>
                <input
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Logo de votre Office / Entreprise</label>
                <label className="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 cursor-pointer hover:bg-slate-50">
                  <Image className="h-4 w-4 text-[#0891B2]" />
                  <span className="truncate">Importer un logo (PNG/JPG)</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Slogan en-tête brochure</label>
                <input
                  value={brochureSlogan}
                  onChange={(e) => setBrochureSlogan(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Coordonnées pied de page</label>
                <input
                  value={brochureContact}
                  onChange={(e) => setBrochureContact(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={chosenSites.length === 0}
              className="w-full rounded-xl bg-[#0891B2] py-2.5 text-xs font-bold text-white hover:bg-[#0e7490] disabled:opacity-40"
            >
              Générer l’aperçu Brochure Pro ({chosenSites.length} fiche(s))
            </button>
          </div>

          {generatedProgram && chosenSites.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-md overflow-hidden">
              {/* Pro Brochure Header */}
              <div className="border-b-4 border-[#F97316] bg-gradient-to-r from-white to-cyan-50 px-6 py-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {brochureLogo && (
                    <img src={brochureLogo} alt="Logo" className="h-14 w-auto object-contain rounded" />
                  )}
                  <div>
                    <div className="text-lg font-extrabold text-slate-900">{state.organization.name}</div>
                    <div className="text-xs text-[#0891B2] font-semibold">{brochureSlogan}</div>
                  </div>
                </div>
                <button
                  onClick={() => window.print()}
                  className="no-print flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <Printer className="h-3.5 w-3.5" /> Imprimer / PDF
                </button>
              </div>

              {/* Brochure Body */}
              <div className="p-6 space-y-4">
                <div className="text-xs uppercase tracking-wider font-bold text-slate-400">
                  Programme personnalisé pour : <span className="text-slate-900">{visitorName}</span>
                </div>
                {chosenSites.map((s, idx) => (
                  <div key={s.id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-base text-[#0891B2]">
                        Étape {idx + 1} · {s.name}
                      </h3>
                      <span className="text-xs font-semibold text-slate-500">{s.region}</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{s.summary}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {s.highlights.map((h) => (
                        <span key={h} className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[10px] font-bold text-[#EA580C]">
                          ★ {h}
                        </span>
                      ))}
                    </div>
                    <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <strong>Accès :</strong> {s.accessInfo} · <strong>Conseils :</strong> {s.practicalTips}
                    </div>
                  </div>
                ))}
              </div>

              {/* Brochure Footer */}
              <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 text-center text-[11px] text-slate-500">
                {state.organization.name} · {brochureContact}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

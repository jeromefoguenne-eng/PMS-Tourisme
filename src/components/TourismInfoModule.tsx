import React, { useState } from 'react';
import { CloudSun, Compass, MapPin, Printer, ShieldCheck } from 'lucide-react';
import { usePms } from '../store/PmsContext';

export const TourismInfoModule: React.FC = () => {
  const { state, logAction } = usePms();
  const [selectedSiteIds, setSelectedSiteIds] = useState<string[]>(['dest-2', 'dest-1']);
  const [visitorProfile, setVisitorProfile] = useState<'family' | 'business' | 'culture' | 'eco'>('family');
  const [visitorName, setVisitorName] = useState('Famille Dupont (4 pax)');
  const [generatedProgram, setGeneratedProgram] = useState(false);

  const toggleSite = (id: string) => {
    setSelectedSiteIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleGenerate = () => {
    setGeneratedProgram(true);
    logAction('Génération programme de séjour', `${visitorName} (${selectedSiteIds.length} étapes)`);
  };

  const chosenSites = state.destinations.filter((d) => selectedSiteIds.includes(d.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">4. Office de Tourisme & Information Destination</h1>
        <p className="text-sm text-slate-500">
          Base documentaire destination (météo, accès, PMR, culture) et générateur d’itinéraires sur mesure.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Destination Sheets */}
        <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.destinations.map((site) => {
            const isSelected = selectedSiteIds.includes(site.id);
            return (
              <div
                key={site.id}
                className={`rounded-2xl border p-5 bg-white shadow-xs transition ${
                  isSelected ? 'border-[#0F4C5C] ring-1 ring-[#0F4C5C]/20' : 'border-[#E2E8F0]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-[#0F4C5C] uppercase">
                      {site.category}
                    </span>
                    <h3 className="mt-1.5 font-bold text-slate-900">{site.name}</h3>
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" /> {site.region}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleSite(site.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      isSelected ? 'bg-[#0F4C5C] text-white' : 'border border-slate-200 text-slate-600'
                    }`}
                  >
                    {isSelected ? 'Sélectionné' : '+ Itinéraire'}
                  </button>
                </div>

                <p className="mt-3 text-xs text-slate-600 leading-relaxed">
                  {state.language === 'fr' ? site.summary : site.summaryEn}
                </p>

                <div className="mt-3 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  <div className="flex items-center gap-1.5">
                    <CloudSun className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    <span>
                      <strong>Météo / Saison :</strong> {site.weather} ({site.bestSeason})
                    </span>
                  </div>
                  <div>
                    <strong>Accès & PMR :</strong> {site.accessInfo}
                  </div>
                  <div className="flex items-start gap-1.5 text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>
                      <strong>Conseils :</strong> {site.practicalTips}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom Itinerary Builder */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Compass className="h-5 w-5 text-[#0F4C5C]" /> Concepteur de Programme de Séjour
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Visiteur / Famille</label>
                <input
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Profil</label>
                <select
                  value={visitorProfile}
                  onChange={(e) => setVisitorProfile(e.target.value as typeof visitorProfile)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="family">Famille avec enfants</option>
                  <option value="culture">Patrimoine & Culture</option>
                  <option value="eco">Écotourisme & Safari</option>
                  <option value="business">Affaires / Bleisure</option>
                </select>
              </div>
            </div>

            <div className="text-xs text-slate-500">
              Étapes sélectionnées ({chosenSites.length}) :{' '}
              <span className="font-semibold text-slate-800">
                {chosenSites.map((s) => s.name).join(' → ') || 'Aucune'}
              </span>
            </div>

            <button
              onClick={handleGenerate}
              disabled={chosenSites.length === 0}
              className="w-full rounded-xl bg-[#0F4C5C] py-2.5 text-xs font-semibold text-white hover:bg-[#0b3a47] disabled:opacity-40"
            >
              Générer le Programme & Brochure
            </button>

            {generatedProgram && chosenSites.length > 0 && (
              <div className="rounded-xl border border-teal-200 bg-teal-50/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-[#0F4C5C] text-sm">Programme sur mesure — {visitorName}</div>
                  <button
                    onClick={() => window.print()}
                    className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-200"
                  >
                    <Printer className="h-3.5 w-3.5" /> Imprimer
                  </button>
                </div>
                {chosenSites.map((s, idx) => (
                  <div key={s.id} className="rounded-lg bg-white p-3 border border-slate-200 text-xs space-y-1">
                    <div className="font-bold text-slate-900">
                      Jour {idx + 1} : {s.name}
                    </div>
                    <div className="text-slate-600">{s.highlights.join(' · ')}</div>
                    <div className="text-amber-700">Recommandation : {s.practicalTips}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

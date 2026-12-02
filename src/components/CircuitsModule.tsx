import React, { useState } from 'react';
import { CheckSquare, Eye, EyeOff, Plus, Printer, Trash2 } from 'lucide-react';
import { usePms } from '../store/PmsContext';
import type { CircuitStep } from '../types/pms';
import { calculateCircuitFinancials, formatMoney } from '../utils/currency';

export const CircuitsModule: React.FC = () => {
  const { state, addCircuit, updateCircuit, deleteCircuit } = usePms();
  const [selectedId, setSelectedId] = useState(state.circuits[0]?.id ?? '');

  // New Circuit form
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDest, setNewDest] = useState('');
  const [newPax, setNewPax] = useState(15);

  // Add step form
  const [stepTitle, setStepTitle] = useState('');
  const [stepSupplier, setStepSupplier] = useState('');
  const [stepPerPax, setStepPerPax] = useState(0);
  const [stepFixed, setStepFixed] = useState(0);
  const [stepClientPrice, setStepClientPrice] = useState(0);

  const circuit = state.circuits.find((c) => c.id === selectedId) ?? state.circuits[0];
  const fin = circuit ? calculateCircuitFinancials(circuit) : null;

  const handleCreateCircuit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addCircuit({
      code: `CIR-${Math.floor(100 + Math.random() * 899)}`,
      name: newName.trim(),
      destination: newDest.trim() || 'Destination',
      durationDays: 2,
      participants: newPax,
      targetMarginPct: 25,
      showItemizedPricesToClient: false,
      steps: [],
      depositPaidEur: 0,
      status: 'draft',
      contractSigned: false,
      insuranceIncluded: true,
    });
    setNewName('');
    setNewDest('');
    setShowNew(false);
  };

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!circuit || !stepTitle.trim()) return;
    const newStep: CircuitStep = {
      id: `step-${Date.now()}`,
      day: 1,
      title: stepTitle.trim(),
      supplierName: stepSupplier.trim() || 'Prestataire local',
      type: 'activity',
      costPerPersonEur: stepPerPax,
      fixedCostEur: stepFixed,
      clientPriceEur: stepClientPrice > 0 ? stepClientPrice : undefined,
      lockedSeats: circuit.participants,
    };
    updateCircuit({ ...circuit, steps: [...circuit.steps, newStep] });
    setStepTitle('');
    setStepSupplier('');
    setStepPerPax(0);
    setStepFixed(0);
    setStepClientPrice(0);
  };

  const removeStep = (stepId: string) => {
    if (!circuit) return;
    updateCircuit({ ...circuit, steps: circuit.steps.filter((s) => s.id !== stepId) });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">3. Vente & Conception de Circuits</h1>
          <p className="text-sm text-slate-500">
            Ajoutez ou supprimez des circuits, fixez un prix indicatif ou facturé par activité et choisissez l’affichage client.
          </p>
        </div>
        <button
          onClick={() => setShowNew(!showNew)}
          className="flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e7490]"
        >
          <Plus className="h-4 w-4" /> Nouveau circuit
        </button>
      </div>

      {showNew && (
        <form
          onSubmit={handleCreateCircuit}
          className="rounded-2xl border border-cyan-200 bg-white p-5 shadow-xs grid grid-cols-1 md:grid-cols-5 gap-3"
        >
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nom du circuit</label>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ex: Circuit Découverte & Gastronomie"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Destination</label>
            <input
              value={newDest}
              onChange={(e) => setNewDest(e.target.value)}
              placeholder="Ville / Région"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Participants</label>
            <input
              type="number"
              min={1}
              value={newPax}
              onChange={(e) => setNewPax(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-end">
            <button type="submit" className="w-full rounded-lg bg-[#0891B2] py-2 text-xs font-semibold text-white">
              Créer le circuit
            </button>
          </div>
        </form>
      )}

      {/* Circuit selector tabs */}
      <div className="flex flex-wrap gap-2">
        {state.circuits.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedId(c.id)}
            className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
              circuit?.id === c.id
                ? 'border-[#0891B2] bg-[#0891B2] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {c.code} · {c.name}
          </button>
        ))}
      </div>

      {!circuit && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-400">
          Aucun circuit configuré. Cliquez sur « + Nouveau circuit » pour commencer.
        </div>
      )}

      {circuit && fin && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left 7 cols: Steps & Cost/Price Builder */}
          <div className="xl:col-span-7 space-y-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-[#0891B2]">{circuit.code}</span>
                  <h2 className="text-lg font-bold text-slate-900">{circuit.name}</h2>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <label className="flex items-center gap-1 font-semibold text-slate-600">
                    Pax :
                    <input
                      type="number"
                      min={1}
                      value={circuit.participants}
                      onChange={(e) => updateCircuit({ ...circuit, participants: Math.max(1, Number(e.target.value)) })}
                      className="w-14 rounded-lg border border-slate-200 px-2 py-1 text-sm font-bold"
                    />
                  </label>
                  <label className="flex items-center gap-1 font-semibold text-slate-600">
                    Marge (%) :
                    <input
                      type="number"
                      min={0}
                      max={70}
                      value={circuit.targetMarginPct}
                      onChange={(e) => updateCircuit({ ...circuit, targetMarginPct: Number(e.target.value) })}
                      className="w-14 rounded-lg border border-slate-200 px-2 py-1 text-sm font-bold"
                    />
                  </label>
                  <button
                    onClick={() => {
                      if (window.confirm(`Supprimer le circuit "${circuit.name}" ?`)) {
                        deleteCircuit(circuit.id);
                      }
                    }}
                    title="Supprimer ce circuit"
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Client Pricing Display Mode Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 border border-slate-200 text-xs">
                <div className="flex items-center gap-2 font-semibold text-slate-700">
                  {circuit.showItemizedPricesToClient ? (
                    <Eye className="h-4 w-4 text-[#0891B2]" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-slate-400" />
                  )}
                  <span>
                    Affichage devis client :{' '}
                    <strong>
                      {circuit.showItemizedPricesToClient
                        ? 'Détail des prix par activité visible'
                        : 'Prix global uniquement (prix activités indicatifs internes)'}
                    </strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateCircuit({
                      ...circuit,
                      showItemizedPricesToClient: !circuit.showItemizedPricesToClient,
                    })
                  }
                  className="rounded-lg bg-white border border-slate-200 px-3 py-1 font-semibold text-[#0891B2] hover:bg-cyan-50"
                >
                  Basculer l’affichage client
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {circuit.steps.map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                    <div>
                      <div className="font-bold text-slate-800 text-sm">{s.title}</div>
                      <div className="text-slate-500">
                        {s.supplierName} · Coût fixe : {formatMoney(s.fixedCostEur, state.currencyDisplay)} · Coût/pax :{' '}
                        {formatMoney(s.costPerPersonEur, state.currencyDisplay)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                        Prix activité :
                        <input
                          type="number"
                          min={0}
                          value={s.clientPriceEur ?? 0}
                          onChange={(e) =>
                            updateCircuit({
                              ...circuit,
                              steps: circuit.steps.map((x) =>
                                x.id === s.id ? { ...x, clientPriceEur: Number(e.target.value) } : x
                              ),
                            })
                          }
                          className="w-16 rounded border border-slate-200 px-1.5 py-1 font-bold text-[#0891B2]"
                        />
                      </label>
                      <button
                        onClick={() => removeStep(s.id)}
                        className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {circuit.steps.length === 0 && (
                  <div className="py-4 text-center text-xs text-slate-400">
                    Aucune activité ajoutée. Ajoutez vos activités, guides ou transports ci-dessous.
                  </div>
                )}
              </div>

              {/* Add Step Form */}
              <form onSubmit={handleAddStep} className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-6 gap-2">
                <input
                  value={stepTitle}
                  onChange={(e) => setStepTitle(e.target.value)}
                  placeholder="Activité / Prestation"
                  className="sm:col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  required
                />
                <input
                  type="number"
                  min={0}
                  value={stepFixed}
                  onChange={(e) => setStepFixed(Number(e.target.value))}
                  placeholder="Coût fixe"
                  title="Coût fixe total"
                  className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min={0}
                  value={stepPerPax}
                  onChange={(e) => setStepPerPax(Number(e.target.value))}
                  placeholder="Coût/pax"
                  title="Coût par personne"
                  className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min={0}
                  value={stepClientPrice}
                  onChange={(e) => setStepClientPrice(Number(e.target.value))}
                  placeholder="Prix client"
                  title="Prix indicatif ou facturé par activité"
                  className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#0891B2] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  + Ajouter
                </button>
              </form>
            </div>
          </div>

          {/* Right 5 cols: Client Quote Preview & Profitability */}
          <div className="xl:col-span-5 space-y-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
              <h3 className="font-bold text-slate-900">Devis Client & Rentabilité ({circuit.participants} pax)</h3>

              {circuit.showItemizedPricesToClient && circuit.steps.length > 0 && (
                <div className="rounded-xl bg-cyan-50/40 border border-cyan-100 p-3 space-y-1 text-xs">
                  <div className="font-bold text-[#0891B2] mb-1">Détail facturé par activité :</div>
                  {circuit.steps.map((s) => (
                    <div key={s.id} className="flex justify-between text-slate-700">
                      <span>{s.title}</span>
                      <span className="font-semibold">
                        {formatMoney((s.clientPriceEur ?? s.costPerPersonEur) * circuit.participants, state.currencyDisplay)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Coût de revient total :</span>
                  <span className="font-semibold">{formatMoney(fin.totalCostEur, state.currencyDisplay)}</span>
                </div>
                <div className="flex justify-between text-[#0891B2] font-bold">
                  <span>Prix global conseillé / pers. :</span>
                  <span>{formatMoney(fin.sellingPricePerPersonEur, state.currencyDisplay)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2">
                  <span className="text-slate-500">Prix global client :</span>
                  <span className="font-bold text-slate-900">{formatMoney(fin.totalRevenueEur, state.currencyDisplay)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Marge brute ({fin.marginPct}%) :</span>
                  <span>{formatMoney(fin.grossMarginEur, state.currencyDisplay)}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-[#0891B2]" /> Dossier Voyage & Conformité
              </h3>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={circuit.contractSigned}
                  onChange={(e) => updateCircuit({ ...circuit, contractSigned: e.target.checked })}
                  className="rounded text-[#0891B2]"
                />
                Contrat & Conditions Générales signés
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={circuit.insuranceIncluded}
                  onChange={(e) => updateCircuit({ ...circuit, insuranceIncluded: e.target.checked })}
                  className="rounded text-[#0891B2]"
                />
                Assurance RC Pro incluse
              </label>

              <div className="flex gap-2 pt-2">
                <select
                  value={circuit.status}
                  onChange={(e) => updateCircuit({ ...circuit, status: e.target.value as typeof circuit.status })}
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold"
                >
                  <option value="draft">Brouillon</option>
                  <option value="quoted">Devis envoyé</option>
                  <option value="confirmed">Confirmé</option>
                  <option value="completed">Clôturé</option>
                </select>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" /> Dossier PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

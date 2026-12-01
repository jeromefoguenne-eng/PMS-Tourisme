import React, { useState } from 'react';
import { CheckSquare, Plus, Printer, Trash2 } from 'lucide-react';
import { usePms } from '../store/PmsContext';
import type { CircuitStep } from '../types/pms';
import { calculateCircuitFinancials, formatMoney } from '../utils/currency';

export const CircuitsModule: React.FC = () => {
  const { state, addCircuit, updateCircuit } = usePms();
  const [selectedId, setSelectedId] = useState(state.circuits[0]?.id ?? '');

  // New Circuit modal/form
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDest, setNewDest] = useState('Abomey & Porto-Novo');
  const [newDays, setNewDays] = useState(2);
  const [newPax, setNewPax] = useState(20);
  const [newMargin, setNewMargin] = useState(25);

  // Add step form
  const [stepTitle, setStepTitle] = useState('');
  const [stepSupplier, setStepSupplier] = useState('');
  const [stepType, setStepType] = useState<CircuitStep['type']>('activity');
  const [stepPerPax, setStepPerPax] = useState(0);
  const [stepFixed, setStepFixed] = useState(0);

  const circuit = state.circuits.find((c) => c.id === selectedId) ?? state.circuits[0];
  const fin = circuit ? calculateCircuitFinancials(circuit) : null;

  const handleCreateCircuit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addCircuit({
      code: `CIR-${Math.floor(100 + Math.random() * 899)}`,
      name: newName.trim(),
      destination: newDest,
      durationDays: newDays,
      participants: newPax,
      targetMarginPct: newMargin,
      steps: [],
      depositPaidEur: 0,
      status: 'draft',
      contractSigned: false,
      insuranceIncluded: true,
    });
    setNewName('');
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
      type: stepType,
      costPerPersonEur: stepPerPax,
      fixedCostEur: stepFixed,
      lockedSeats: circuit.participants,
    };
    updateCircuit({ ...circuit, steps: [...circuit.steps, newStep] });
    setStepTitle('');
    setStepSupplier('');
    setStepPerPax(0);
    setStepFixed(0);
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
            Calcul du coût de revient, marge, prestataires, dossier voyage et suivi des acomptes.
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
          className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs grid grid-cols-1 md:grid-cols-5 gap-3"
        >
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nom du circuit</label>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ex: Week-end Royal Abomey & Porto-Novo"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Destination</label>
            <input
              value={newDest}
              onChange={(e) => setNewDest(e.target.value)}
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
          <div className="flex items-end gap-2">
            <button type="submit" className="w-full rounded-lg bg-[#0891B2] py-2 text-xs font-semibold text-white">
              Créer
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

      {circuit && fin && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left 7 cols: Steps & Cost Builder */}
          <div className="xl:col-span-7 space-y-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-[#0891B2]">{circuit.code}</span>
                  <h2 className="text-lg font-bold text-slate-900">{circuit.name}</h2>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <label className="flex items-center gap-1.5 font-semibold text-slate-600">
                    Pax :
                    <input
                      type="number"
                      min={1}
                      value={circuit.participants}
                      onChange={(e) => updateCircuit({ ...circuit, participants: Math.max(1, Number(e.target.value)) })}
                      className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-sm font-bold"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 font-semibold text-slate-600">
                    Marge cible (%) :
                    <input
                      type="number"
                      min={0}
                      max={70}
                      value={circuit.targetMarginPct}
                      onChange={(e) => updateCircuit({ ...circuit, targetMarginPct: Number(e.target.value) })}
                      className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-sm font-bold"
                    />
                  </label>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {circuit.steps.map((s) => (
                  <div key={s.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <div className="font-semibold text-slate-800">{s.title}</div>
                      <div className="text-xs text-slate-500">
                        {s.supplierName} · {s.type} · Fixe: {s.fixedCostEur} € + Variable: {s.costPerPersonEur} €/pax
                      </div>
                    </div>
                    <button
                      onClick={() => removeStep(s.id)}
                      className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {circuit.steps.length === 0 && (
                  <div className="py-4 text-center text-xs text-slate-400">
                    Aucune étape ajoutée. Ajoutez transport, hébergement ou guide ci-dessous.
                  </div>
                )}
              </div>

              {/* Add Step Form */}
              <form onSubmit={handleAddStep} className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-5 gap-2">
                <input
                  value={stepTitle}
                  onChange={(e) => setStepTitle(e.target.value)}
                  placeholder="Prestation (ex: Bus 25 pl.)"
                  className="sm:col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  required
                />
                <input
                  type="number"
                  min={0}
                  value={stepFixed}
                  onChange={(e) => setStepFixed(Number(e.target.value))}
                  placeholder="Coût fixe €"
                  title="Coût fixe total (€)"
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min={0}
                  value={stepPerPax}
                  onChange={(e) => setStepPerPax(Number(e.target.value))}
                  placeholder="€/pax"
                  title="Coût variable par personne (€)"
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#0891B2] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  + Étape
                </button>
              </form>
            </div>
          </div>

          {/* Right 5 cols: Profitability & Travel Dossier */}
          <div className="xl:col-span-5 space-y-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
              <h3 className="font-bold text-slate-900">Calcul de Rentabilité ({circuit.participants} pax)</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Coût de revient total :</span>
                  <span className="font-semibold">{formatMoney(fin.totalCostEur, state.currencyDisplay)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Coût de revient / pers. :</span>
                  <span className="font-semibold">{formatMoney(fin.costPerPersonEur, state.currencyDisplay)}</span>
                </div>
                <div className="flex justify-between text-[#0891B2] font-bold">
                  <span>Prix de vente conseillé / pers. :</span>
                  <span>{formatMoney(fin.sellingPricePerPersonEur, state.currencyDisplay)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2">
                  <span className="text-slate-500">Chiffre d’affaires total :</span>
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
                Assurance RC Pro & Rapatriement incluse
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

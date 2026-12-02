import React, { useState } from 'react';
import { Car, Hotel, Plane, Send, Terminal as TerminalIcon, Trash2 } from 'lucide-react';
import { usePms } from '../store/PmsContext';
import { formatMoney } from '../utils/currency';

export const GdsModule: React.FC = () => {
  const { state, runGdsCommand, clearGdsTerminal } = usePms();
  const [gdsMode, setGdsMode] = useState<'cli' | 'gui'>('cli');
  const [cmdInput, setCmdInput] = useState('');

  // GUI helper state
  const [paxName, setPaxName] = useState('DOSSOU/KOFFI MR');
  const [contact, setContact] = useState('+229 97 00 11 22');

  const activePnr = state.pnrs.find((p) => p.recordLocator === state.activePnrLocator) ?? state.pnrs[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmdInput.trim()) return;
    runGdsCommand(cmdInput);
    setCmdInput('');
  };

  const quickCommands = [
    'AN25NOVCOOPAR',
    'SS1Y1',
    'NM1DOSSOU/KOFFI MR',
    'AP +229 97 00 11 22',
    'TKOK',
    'FXP',
    'ET',
    'TTP',
    'HELP',
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">6. Terminal GDS Pédagogique (Style Amadeus)</h1>
          <p className="text-sm text-slate-500">
            Disponibilités aériennes/voitures, création de dossier passager (PNR), tarification (FXP), clôture (ET) et émission (TTP).
          </p>
          <p className="mt-1 text-xs text-[#0891B2] bg-cyan-50/60 border border-cyan-100 rounded-lg px-3 py-1.5 inline-block">
            💡 <strong>À quoi sert ce module ?</strong> Dans le tourisme, un <strong>GDS</strong> (comme Amadeus) est le
            système utilisé par les agences de voyages pour consulter les vols en temps réel et émettre des billets d’avion officiels.
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
          <button
            onClick={() => setGdsMode('cli')}
            className={`rounded-lg px-3 py-1.5 ${gdsMode === 'cli' ? 'bg-[#0F172A] text-emerald-400' : 'text-slate-600'}`}
          >
            Mode Lignes de commande
          </button>
          <button
            onClick={() => setGdsMode('gui')}
            className={`rounded-lg px-3 py-1.5 ${gdsMode === 'gui' ? 'bg-[#0891B2] text-white' : 'text-slate-600'}`}
          >
            Mode Graphique Assisté
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left 7 cols: CLI or GUI */}
        <div className="xl:col-span-7 space-y-4">
          {gdsMode === 'cli' ? (
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5 text-slate-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <TerminalIcon className="h-4 w-4" /> AMADEUS TRAINING SHELL — SESSION ACTIVE
                </div>
                <button
                  onClick={clearGdsTerminal}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Effacer
                </button>
              </div>

              <div className="h-72 overflow-y-auto font-mono text-xs space-y-1.5 pr-2">
                {state.terminalHistory.map((line) => (
                  <div
                    key={line.id}
                    className={
                      line.type === 'error'
                        ? 'text-rose-400'
                        : line.type === 'success'
                          ? 'text-emerald-400 font-semibold'
                          : line.type === 'input'
                            ? 'text-amber-300'
                            : 'text-slate-300'
                    }
                  >
                    {line.type === 'input' ? `> ${line.text}` : line.text}
                  </div>
                ))}
              </div>

              <form onSubmit={handleSend} className="flex gap-2">
                <input
                  value={cmdInput}
                  onChange={(e) => setCmdInput(e.target.value)}
                  placeholder="Tapez une commande GDS (ex: AN25NOVCOOPAR, SS1Y1, HELP)..."
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-emerald-300 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  <Send className="h-3.5 w-3.5" /> Exécuter
                </button>
              </form>

              {state.mode !== 'exam' && (
                <div className="pt-2 border-t border-slate-800">
                  <div className="text-[11px] text-slate-400 mb-2">Raccourcis pédagogiques (Mode Apprentissage) :</div>
                  <div className="flex flex-wrap gap-1.5">
                    {quickCommands.map((qc) => (
                      <button
                        key={qc}
                        type="button"
                        onClick={() => runGdsCommand(qc)}
                        className="rounded-md bg-slate-800 px-2 py-1 font-mono text-[11px] text-emerald-300 hover:bg-slate-700"
                      >
                        {qc}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Flights */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
                <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                  <Plane className="h-4 w-4 text-[#0891B2]" /> Vols disponibles (1 clic = Vendre SS1Y)
                </h3>
                <div className="space-y-2">
                  {state.gdsFlights.map((f, idx) => (
                    <div
                      key={f.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                    >
                      <div>
                        <span className="font-mono font-bold text-[#0891B2]">
                          {f.airline} {f.flightNumber}
                        </span>{' '}
                        · <strong>{f.origin} → {f.destination}</strong> · {f.date} ({f.depTime} - {f.arrTime})
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{f.baseFareEur + f.taxesEur} € TTC</span>
                        <button
                          onClick={() => {
                            runGdsCommand(`AN${f.date}${f.origin}${f.destination}`);
                            runGdsCommand(`SS1Y1`);
                          }}
                          className="rounded-lg bg-[#0891B2] px-2.5 py-1 font-semibold text-white hover:bg-[#0e7490]"
                        >
                          Vendre (SS1Y)
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hotels & Cars */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs space-y-2">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                    <Hotel className="h-4 w-4 text-[#0891B2]" /> Hôtels GDS
                  </h4>
                  {state.gdsHotels.map((h, i) => (
                    <div key={h.id} className="flex items-center justify-between text-xs border-b border-slate-100 pb-1.5">
                      <div>
                        <div className="font-semibold">{h.name}</div>
                        <div className="text-slate-400">
                          {h.cityCode} · {h.ratePerNightEur} €/nuit
                        </div>
                      </div>
                      <button
                        onClick={() => runGdsCommand(`HS${i + 1}`)}
                        className="rounded bg-teal-50 px-2 py-1 font-semibold text-[#0891B2]"
                      >
                        + HS{i + 1}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs space-y-2">
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                    <Car className="h-4 w-4 text-[#0891B2]" /> Voitures GDS
                  </h4>
                  {state.gdsCars.map((c, i) => (
                    <div key={c.id} className="flex items-center justify-between text-xs border-b border-slate-100 pb-1.5">
                      <div>
                        <div className="font-semibold">
                          {c.vendor} {c.vehicleClass}
                        </div>
                        <div className="text-slate-400">
                          {c.cityCode} · {c.dailyRateEur} €/jour
                        </div>
                      </div>
                      <button
                        onClick={() => runGdsCommand(`CS${i + 1}`)}
                        className="rounded bg-teal-50 px-2 py-1 font-semibold text-[#0891B2]"
                      >
                        + CS{i + 1}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Passenger & Finalize GUI */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex gap-2">
                    <input
                      value={paxName}
                      onChange={(e) => setPaxName(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-mono"
                    />
                    <button
                      onClick={() => runGdsCommand(`NM1${paxName}`)}
                      className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      + NM
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-mono"
                    />
                    <button
                      onClick={() => {
                        runGdsCommand(`AP ${contact}`);
                        runGdsCommand('TKOK');
                      }}
                      className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      + AP/TK
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => runGdsCommand('FXP')}
                    className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Tarifer (FXP)
                  </button>
                  <button
                    onClick={() => runGdsCommand('ET')}
                    className="rounded-lg bg-[#0891B2] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Clôturer PNR (ET)
                  </button>
                  <button
                    onClick={() => runGdsCommand('TTP')}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Émettre E-Ticket (TTP)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right 5 cols: Active PNR Inspector */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="text-xs font-semibold uppercase text-slate-400">Dossier Passager (PNR)</div>
                <div className="font-mono text-xl font-extrabold text-[#0891B2]">
                  {activePnr ? activePnr.recordLocator : 'AUCUN PNR ACTIF'}
                </div>
              </div>
              {activePnr && (
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    activePnr.ticketIssued ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {activePnr.ticketIssued ? 'E-Ticket Émis' : 'En attente émission'}
                </span>
              )}
            </div>

            {activePnr ? (
              <div className="space-y-3 text-xs">
                <div>
                  <span className="font-bold text-slate-500">PASSAGERS :</span>
                  <div className="mt-1 font-mono text-slate-900">
                    {activePnr.passengers.length > 0 ? activePnr.passengers.join(', ') : '(Manquant — utilisez NM)'}
                  </div>
                </div>
                <div>
                  <span className="font-bold text-slate-500">SEGMENTS :</span>
                  <div className="mt-1 space-y-1">
                    {activePnr.segments.map((s, i) => (
                      <div
                        key={s.id}
                        className={`rounded-lg px-2.5 py-1.5 font-mono ${
                          s.status === 'XX' ? 'bg-rose-50 text-rose-700 line-through' : 'bg-slate-50 text-slate-800'
                        }`}
                      >
                        {i + 1}. [{s.status}] {s.summary}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <div>
                    <span className="font-bold text-slate-500">CONTACT (AP) :</span>
                    <div className="font-mono">{activePnr.contact || '(Manquant)'}</div>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500">TICKETING (TK) :</span>
                    <div className="font-mono">{activePnr.ticketingDeadline || '(Manquant)'}</div>
                  </div>
                </div>
                {activePnr.ticketNumbers.length > 0 && (
                  <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-800 font-mono">
                    E-TKT : {activePnr.ticketNumbers.join(', ')}
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-sm font-bold text-slate-900">
                  <span>Total PNR :</span>
                  <span>{formatMoney(activePnr.totalEur, state.currencyDisplay)}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Lancez une disponibilité (<code>AN25NOVCOOPAR</code>) et vendez un segment (<code>SS1Y1</code>) pour
                démarrer un PNR.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

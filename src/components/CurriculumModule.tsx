import React, { useState } from 'react';
import { BookOpen, CheckCircle2, GraduationCap, Play, ShieldAlert, Trophy } from 'lucide-react';
import { courseLevels } from '../data/initialData';
import { usePms } from '../store/PmsContext';
import type { PedagogicalMode } from '../types/pms';

export const CurriculumModule: React.FC = () => {
  const { state, setRole, setMode, setActiveScenario, setActiveModule, submitQuizScore, injectIncident } = usePms();
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const currentLevel = courseLevels.find((l) => l.level === selectedLevel) ?? courseLevels[0];
  const levelScenarios = state.scenarios.filter((s) => s.level === selectedLevel);

  const handleLaunchScenario = (id: string, expectedModule: typeof state.activeModule) => {
    setActiveScenario(id);
    setActiveModule(expectedModule);
  };

  const handleSubmitQuiz = () => {
    const total = currentLevel.quiz.length;
    const correct = currentLevel.quiz.filter((q) => answers[q.id] === q.correctIndex).length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 100;
    submitQuizScore(selectedLevel, pct);
    setQuizSubmitted(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Parcours Pédagogique PMS-T (6 Niveaux & 22+ Scénarios)</h1>
          <p className="text-sm text-slate-500">
            Objectifs, tutoriels guidés, études de cas, quiz d’auto-évaluation et bibliothèque de scénarios.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs font-bold text-amber-900">
          <Trophy className="h-4 w-4 text-amber-600" />
          <span>
            {state.completedScenarioIds.length}/{state.scenarios.length} scénarios validés · {state.points} pts
          </span>
        </div>
      </div>

      {/* Pedagogical Role & Mode Bar (moved inside Curriculum) */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            {(['student', 'teacher'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`rounded-lg px-3 py-1.5 transition ${
                  state.role === r ? 'bg-white text-[#0891B2] shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {r === 'student' ? 'Espace Étudiant' : 'Espace Enseignant'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['learning', 'exercise', 'exam'] as PedagogicalMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  state.mode === m
                    ? m === 'exam'
                      ? 'bg-[#F97316] text-white'
                      : 'bg-[#0891B2] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {m === 'learning' ? 'Mode Apprentissage' : m === 'exercise' ? 'Mode Exercice' : 'Mode Examen'}
              </button>
            ))}
          </div>
        </div>

        {state.role === 'teacher' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-amber-900 flex items-center gap-1">
              <ShieldAlert className="h-4 w-4 text-amber-600" /> Incidents (Prof) :
            </span>
            <button
              onClick={() => injectIncident('overbooking')}
              className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 border border-amber-200 hover:bg-amber-100"
            >
              + Surbooking VIP
            </button>
            <button
              onClick={() => injectIncident('claim')}
              className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 border border-amber-200 hover:bg-amber-100"
            >
              + Réclamation tarif
            </button>
            <button
              onClick={() => injectIncident('pos_discrepancy')}
              className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 border border-amber-200 hover:bg-amber-100"
            >
              + Écart caisse
            </button>
          </div>
        )}
      </div>

      {/* 6 Level Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {courseLevels.map((lvl) => {
          const score = state.quizScores[lvl.level];
          return (
            <button
              key={lvl.level}
              onClick={() => {
                setSelectedLevel(lvl.level);
                setQuizSubmitted(false);
                setAnswers({});
              }}
              className={`rounded-xl border p-3 text-left transition ${
                selectedLevel === lvl.level
                  ? 'border-[#0891B2] bg-[#0891B2] text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="text-[11px] font-bold uppercase opacity-80">Niveau {lvl.level}</div>
              <div className="text-xs font-bold truncate mt-0.5">{lvl.title.split('–')[1]?.trim() ?? lvl.title}</div>
              {score !== undefined && (
                <div className="mt-1 text-[10px] font-semibold text-emerald-300">Quiz : {score}%</div>
              )}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left 6 cols: Objectives, Tutorial, Case Study, Quiz */}
        <div className="xl:col-span-6 space-y-5">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[#0891B2]" /> {currentLevel.title}
              </h2>
              <p className="text-xs text-slate-500">{currentLevel.subtitle}</p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-1.5">Objectifs pédagogiques</h3>
              <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                {currentLevel.objectives.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </div>

            {state.mode !== 'exam' && (
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-1.5">
                <h3 className="text-xs font-bold uppercase text-[#0891B2] flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" /> Tutoriel pas-à-pas
                </h3>
                <ol className="list-decimal pl-5 text-xs text-slate-700 space-y-1">
                  {currentLevel.tutorialSteps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
            )}

            <div className="rounded-xl bg-amber-50/70 p-4 border border-amber-200 space-y-1">
              <div className="text-xs font-bold text-amber-900">{currentLevel.caseStudy.title}</div>
              <p className="text-xs text-slate-700">{currentLevel.caseStudy.context}</p>
              <div className="text-xs font-semibold text-amber-800 pt-1">
                Livrable attendu : {currentLevel.caseStudy.deliverable}
              </div>
            </div>
          </div>

          {/* Interactive Quiz */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Quiz d’auto-évaluation — Niveau {selectedLevel}</h3>
            {currentLevel.quiz.map((q) => (
              <div key={q.id} className="space-y-2 text-xs">
                <div className="font-semibold text-slate-800">{q.question}</div>
                <div className="space-y-1.5">
                  {q.options.map((opt, idx) => (
                    <label
                      key={idx}
                      className={`flex items-center gap-2 rounded-lg border p-2.5 cursor-pointer ${
                        answers[q.id] === idx ? 'border-[#0891B2] bg-teal-50/40' : 'border-slate-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={answers[q.id] === idx}
                        onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
                {quizSubmitted && (
                  <div
                    className={`rounded-lg p-2 text-[11px] ${
                      answers[q.id] === q.correctIndex
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-rose-50 text-rose-800'
                    }`}
                  >
                    {answers[q.id] === q.correctIndex ? 'Correct ! ' : 'À revoir : '}
                    {q.explanation}
                  </div>
                )}
              </div>
            ))}
            <button
              onClick={handleSubmitQuiz}
              className="w-full rounded-xl bg-[#0891B2] py-2 text-xs font-semibold text-white hover:bg-[#0e7490]"
            >
              Valider le Quiz
            </button>
          </div>
        </div>

        {/* Right 6 cols: Scenarios for this level + All Scenarios */}
        <div className="xl:col-span-6 space-y-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm">
              Scénarios du Niveau {selectedLevel} ({levelScenarios.length})
            </h3>
            <div className="space-y-3">
              {levelScenarios.map((sc) => {
                const done = state.completedScenarioIds.includes(sc.id);
                const isActive = state.activeScenarioId === sc.id;
                return (
                  <div
                    key={sc.id}
                    className={`rounded-xl border p-4 space-y-2 ${
                      isActive ? 'border-[#0891B2] bg-teal-50/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#0891B2]">{sc.code}</span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase">
                          {sc.difficulty}
                        </span>
                        {sc.isAnglophone && (
                          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                            EN
                          </span>
                        )}
                      </div>
                      {done && (
                        <span className="flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Validé
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-sm text-slate-900">
                      {state.language === 'fr' ? sc.title : sc.titleEn}
                    </div>
                    <p className="text-xs text-slate-600">{state.language === 'fr' ? sc.brief : sc.briefEn}</p>
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleLaunchScenario(sc.id, sc.expectedModule)}
                        className="flex items-center gap-1.5 rounded-lg bg-[#0891B2] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0e7490]"
                      >
                        <Play className="h-3.5 w-3.5" /> Lancer ce scénario ({sc.maxPoints} pts)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Chip } from '../components/ui/Primitives';
import { useAppState } from '../context/AppStateContext';
import { getActiveAiProvider } from '../services/ai/aiService';
import {
  CALCULATION_CATEGORIES,
  PRACTICE_PROBLEMS,
  solveCalculation,
} from '../services/calculationEngine';
import type { CalculationCategoryId, CalculationResult } from '../types/pharma';

const DEFAULT_INPUTS: Record<CalculationCategoryId, Record<string, string>> = {
  percentage: { pct: '5', vol: '500' },
  dilution: { c1: '10', v1: 'Unknown', c2: '2', v2: '500', unit: 'mL' },
  alligation: { high: '95', low: '20', target: '40', vol: '600' },
  dose: { adultDose: '500', age: '8', weightKg: '24' },
  isotonicity: { vol: '100', drugPct: '1', eVal: '0.24' },
  displacement: { count: '12', mouldCap: '1', drugMg: '300', dv: '4.7' },
  molarity: { molarity: '0.1', mw: '40', volMl: '250', nFactor: '1' },
  'molecular-weight': { formula: 'C9H8O4' },
  pharmacokinetics: { ke: '0.1155', vd: '35', f: '0.8', cp: '10' },
  analysis: { absorbance: '0.480', a1pct: '400', pathLen: '1', dilFactor: '10' },
};

const FIELD_DEFS: Record<
  CalculationCategoryId,
  Array<{ key: string; label: string; placeholder?: string }>
> = {
  percentage: [
    { key: 'pct', label: 'Percentage Strength (% w/v)' },
    { key: 'vol', label: 'Final Volume (mL)' },
  ],
  dilution: [
    { key: 'c1', label: 'Stock Conc. C₁ (%)' },
    { key: 'v1', label: 'Stock Vol. V₁ (leave Unknown)' },
    { key: 'c2', label: 'Target Conc. C₂ (%)' },
    { key: 'v2', label: 'Final Vol. V₂' },
  ],
  alligation: [
    { key: 'high', label: 'Higher Stock (%)' },
    { key: 'low', label: 'Lower Stock (%)' },
    { key: 'target', label: 'Target Strength (%)' },
    { key: 'vol', label: 'Total Volume (mL)' },
  ],
  dose: [
    { key: 'adultDose', label: 'Adult Dose (mg)' },
    { key: 'age', label: 'Child Age (years)' },
    { key: 'weightKg', label: 'Child Weight (kg)' },
  ],
  isotonicity: [
    { key: 'vol', label: 'Solution Volume (mL)' },
    { key: 'drugPct', label: 'Drug Conc. (% w/v)' },
    { key: 'eVal', label: 'NaCl Equivalent (E)' },
  ],
  displacement: [
    { key: 'count', label: 'No. of Suppositories' },
    { key: 'mouldCap', label: 'Mould Capacity (g)' },
    { key: 'drugMg', label: 'Drug / Suppository (mg)' },
    { key: 'dv', label: 'Displacement Value (DV)' },
  ],
  molarity: [
    { key: 'molarity', label: 'Target Molarity (M)' },
    { key: 'mw', label: 'Molecular Weight (g/mol)' },
    { key: 'volMl', label: 'Volume (mL)' },
    { key: 'nFactor', label: 'n-Factor / Valency' },
  ],
  'molecular-weight': [
    { key: 'formula', label: 'Chemical Formula (e.g., C9H8O4, Ca(OH)2)', placeholder: 'C9H8O4' },
  ],
  pharmacokinetics: [
    { key: 'ke', label: 'Elim. Rate Constant ke (h⁻¹)' },
    { key: 'vd', label: 'Volume of Dist. Vd (L)' },
    { key: 'f', label: 'Bioavailability F (0–1)' },
    { key: 'cp', label: 'Target Plasma Conc. (mg/L)' },
  ],
  analysis: [
    { key: 'absorbance', label: 'Measured Absorbance (A)' },
    { key: 'a1pct', label: 'Specific Absorbance A(1%, 1cm)' },
    { key: 'pathLen', label: 'Path Length b (cm)' },
    { key: 'dilFactor', label: 'Dilution Factor' },
  ],
};

export const CalculationLabPage: React.FC = () => {
  const { state, addCalculationHistory } = useAppState();
  const [category, setCategory] = useState<CalculationCategoryId>('dilution');
  const [inputs, setInputs] = useState<Record<string, string>>(DEFAULT_INPUTS.dilution);
  const [questionText, setQuestionText] = useState(CALCULATION_CATEGORIES[1].sampleProblem);
  const [result, setResult] = useState<CalculationResult | null>(() =>
    solveCalculation('dilution', DEFAULT_INPUTS.dilution),
  );
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [aiNote, setAiNote] = useState<string>('');
  const [isExplaining, setIsExplaining] = useState(false);

  const [practiceIdx, setPracticeIdx] = useState(0);
  const [practiceInput, setPracticeInput] = useState('');
  const [practiceVerdict, setPracticeVerdict] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const activeMeta = CALCULATION_CATEGORIES.find((c) => c.id === category)!;
  const activePractice = PRACTICE_PROBLEMS[practiceIdx];

  const handleSelectCategory = (catId: CalculationCategoryId) => {
    setCategory(catId);
    const meta = CALCULATION_CATEGORIES.find((c) => c.id === catId)!;
    const defs = DEFAULT_INPUTS[catId];
    setInputs(defs);
    setQuestionText(meta.sampleProblem);
    setErrorMsg('');
    setAiNote('');
    try {
      setResult(solveCalculation(catId, defs));
    } catch {
      setResult(null);
    }
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const solved = solveCalculation(category, inputs);
      setResult(solved);
      addCalculationHistory({
        id: `calc-${Date.now()}`,
        category,
        categoryLabel: activeMeta.title,
        problemSummary: questionText.slice(0, 60) || solved.summaryTitle,
        resultValue: solved.primaryValue,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid numeric input.');
    }
  };

  const handleAskAssistant = async () => {
    setIsExplaining(true);
    const provider = getActiveAiProvider();
    const explanation = await provider.explainCalculation({
      category,
      questionText,
      latestResult: result,
    });
    setAiNote(explanation);
    setIsExplaining(false);
  };

  const handleCheckPractice = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(practiceInput.trim());
    if (Number.isNaN(val)) {
      setPracticeVerdict('wrong');
      return;
    }
    const ok = Math.abs(val - activePractice.expectedNumber) <= activePractice.tolerance;
    setPracticeVerdict(ok ? 'correct' : 'wrong');
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-display-lg text-light-on-surface">Calculation Lab</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Deterministic pharmaceutical calculation engines across all 10 B.Pharm practical domains
          </p>
        </div>
        <Chip label="Deterministic Engine Active" tone="green" icon="check_circle" />
      </div>

      {/* 10 Calculation Categories Grid */}
      <section aria-labelledby="categories-heading" className="flex flex-col gap-gutter-md">
        <h2 id="categories-heading" className="font-headline text-headline-md text-light-on-surface">
          Calculation Categories
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-sm items-stretch">
          {CALCULATION_CATEGORIES.map((cat) => {
            const active = cat.id === category;
            return (
              <div
                key={cat.id}
                onClick={() => handleSelectCategory(cat.id)}
                className={`cursor-pointer rounded-md p-gutter-md border flex flex-col justify-between gap-2 transition-colors ${
                  active
                    ? 'bg-frame-dark text-on-frame-dark border-frame-dark shadow-sm'
                    : 'bg-light-surface-card border-light-outline hover:bg-light-surface-muted'
                }`}
              >
                <div>
                  <h3 className="font-title text-title-md leading-snug mb-1">{cat.title}</h3>
                  <p className={`font-body text-body-sm ${active ? 'text-frame-muted' : 'text-light-on-surface-variant'}`}>
                    {cat.shortDesc}
                  </p>
                </div>
                <span
                  className={`self-start rounded-full px-gutter-md py-1 font-label text-label-sm ${
                    active ? 'bg-pastel-cyan text-on-pastel-cyan' : `bg-light-surface-muted ${cat.pastelAccent}`
                  }`}
                >
                  {active ? 'Selected' : 'Explore'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Two-Area Workspace Grid (8 cols + 4 cols) */}
      <div className="grid grid-cols-12 gap-gutter-xl items-start">
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Interactive Calculation Workspace */}
          <section aria-labelledby="workspace-heading" className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl shadow-ambient flex flex-col gap-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <h2 id="workspace-heading" className="font-headline text-headline-md">
                Interactive Calculation Workspace — {activeMeta.title}
              </h2>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {activeMeta.formulaExpression}
              </span>
            </header>

            <form onSubmit={handleCalculate} className="space-y-gutter-md">
              <div className="space-y-1">
                <label className="font-label text-label-sm text-light-on-surface-variant">
                  Problem Statement / Notes
                </label>
                <textarea
                  rows={2}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  className="w-full rounded-md border border-light-outline bg-light-surface p-gutter-md font-body text-body-md focus:border-light-primary focus:ring-0"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter-sm">
                {FIELD_DEFS[category].map((field) => (
                  <div key={field.key} className="space-y-1">
                    <label className="block font-label text-label-sm text-light-on-surface-variant">
                      {field.label}
                    </label>
                    <input
                      type="text"
                      value={inputs[field.key] ?? ''}
                      placeholder={field.placeholder}
                      onChange={(e) =>
                        setInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className={`w-full rounded-full border border-light-outline px-gutter-md py-1.5 font-mono text-mono-sm focus:border-light-primary focus:ring-0 ${
                        (inputs[field.key] ?? '').toLowerCase() === 'unknown'
                          ? 'bg-pastel-cyan/45 text-on-pastel-cyan'
                          : 'bg-light-surface text-light-on-surface'
                      }`}
                    />
                  </div>
                ))}
              </div>

              {errorMsg && (
                <div className="rounded-md bg-pastel-pink text-on-pastel-pink px-gutter-md py-2 font-body text-body-sm">
                  {errorMsg}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-frame-dark text-on-frame-dark px-gutter-lg py-2 font-label text-label-md hover:bg-frame-control"
                >
                  <span className="material-symbols-outlined text-[18px]">calculate</span>
                  <span>Calculate Step-by-Step</span>
                </button>
                <button
                  type="button"
                  onClick={handleAskAssistant}
                  disabled={isExplaining}
                  className="inline-flex items-center gap-1.5 rounded-full bg-pastel-lavender text-on-pastel-lavender px-gutter-lg py-2 font-label text-label-md"
                >
                  <span className="material-symbols-outlined text-[18px]">smart_toy</span>
                  <span>{isExplaining ? 'Explaining...' : 'AI Calculation Assistant'}</span>
                </button>
              </div>
            </form>

            {/* Step-by-Step Solution */}
            {result && (
              <div className="rounded-lg bg-light-surface border border-light-outline p-gutter-lg space-y-gutter-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-label text-label-sm text-light-on-surface-variant">
                      {result.summaryTitle}
                    </div>
                    <div className="font-stat text-headline-lg font-mono text-light-on-surface">
                      {result.primaryValue}
                    </div>
                  </div>
                  <Chip label="Verified Formula" tone="green" />
                </div>

                <div className="rounded-md bg-pastel-cyan/45 text-on-pastel-cyan px-gutter-md py-2 font-mono text-mono-sm">
                  Formula: {result.formulaUsed}
                </div>

                <ol className="space-y-1.5 font-body text-body-md list-decimal pl-5">
                  {result.steps.map((st) => (
                    <li key={st}>{st}</li>
                  ))}
                </ol>

                {result.notes.length > 0 && (
                  <p className="font-body text-body-sm text-light-on-surface-variant pt-1">
                    Note: {result.notes.join(' ')}
                  </p>
                )}
              </div>
            )}

            {aiNote && (
              <div className="rounded-md bg-pastel-lavender/45 text-on-pastel-lavender p-gutter-md font-body text-body-sm whitespace-pre-line">
                <strong>AI Calculation Assistant:</strong>
                {'\n'}
                {aiNote}
              </div>
            )}
          </section>

          {/* Interactive Practice Mode */}
          <section className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl shadow-sm space-y-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md">Practice Mode</h2>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                Problem {practiceIdx + 1} / {PRACTICE_PROBLEMS.length}
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface">{activePractice.prompt}</p>
            <form onSubmit={handleCheckPractice} className="flex flex-wrap items-center gap-gutter-sm">
              <input
                type="text"
                value={practiceInput}
                onChange={(e) => {
                  setPracticeInput(e.target.value);
                  setPracticeVerdict('idle');
                }}
                placeholder={`Enter numeric answer (${activePractice.unit})`}
                className="w-56 rounded-full border border-light-outline bg-light-surface px-gutter-md py-1.5 font-mono text-mono-sm focus:border-light-primary focus:ring-0"
              />
              <button
                type="submit"
                className="rounded-full bg-frame-dark text-on-frame-dark px-gutter-lg py-1.5 font-label text-label-sm"
              >
                Check Answer
              </button>
              <button
                type="button"
                onClick={() => {
                  setPracticeIdx((i) => (i + 1) % PRACTICE_PROBLEMS.length);
                  setPracticeInput('');
                  setPracticeVerdict('idle');
                }}
                className="rounded-full bg-light-surface-muted px-gutter-md py-1.5 font-label text-label-sm hover:bg-light-outline"
              >
                Next Problem
              </button>
            </form>
            {practiceVerdict !== 'idle' && (
              <div
                className={`rounded-md p-gutter-md font-body text-body-sm ${
                  practiceVerdict === 'correct'
                    ? 'bg-pastel-green text-on-pastel-green'
                    : 'bg-pastel-yellow text-on-pastel-yellow'
                }`}
              >
                {practiceVerdict === 'correct'
                  ? `Correct! ${activePractice.explanation}`
                  : `Expected ${activePractice.expectedNumber} ${activePractice.unit}. ${activePractice.explanation}`}
              </div>
            )}
          </section>
        </div>

        {/* Right Rail: Formula Library & Calculation History (4 cols) */}
        <aside className="col-span-12 lg:col-span-4 flex flex-col gap-gutter-md">
          <section className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm space-y-gutter-sm">
            <h2 className="font-headline text-headline-md">Formula Library</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {CALCULATION_CATEGORIES.map((c) => (
                <div
                  key={c.id}
                  onClick={() => handleSelectCategory(c.id)}
                  className="cursor-pointer rounded-md bg-light-surface border border-light-outline p-gutter-sm hover:bg-light-surface-muted"
                >
                  <div className="font-label text-label-md">{c.formulaTitle}</div>
                  <div className="font-mono text-[11px] text-light-on-surface-variant mt-0.5">
                    {c.formulaExpression}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm space-y-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md">Calculation History</h2>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {state.calculationHistory.length}
              </span>
            </div>
            <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {state.calculationHistory.map((item) => (
                <li key={item.id} className="rounded-md bg-light-surface border border-light-outline p-gutter-sm">
                  <div className="flex items-center justify-between font-label text-label-sm">
                    <span>{item.categoryLabel}</span>
                    <span className="font-mono text-light-on-surface">{item.resultValue}</span>
                  </div>
                  <div className="font-body text-body-sm text-light-on-surface-variant truncate">
                    {item.problemSummary} • {item.timestamp}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
};

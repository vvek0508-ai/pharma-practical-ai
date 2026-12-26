import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Chip } from '../components/ui/Primitives';
import { useAppState } from '../context/AppStateContext';
import { getExperimentById, getSubjectBySlug } from '../data/pharmaCatalog';
import { getActiveAiProvider } from '../services/ai/aiService';

export const ExperimentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const experiment = getExperimentById(id ?? 'BP111P-1');
  const {
    state,
    setExperimentStatus,
    toggleExperimentStep,
    toggleExperimentReagent,
    toggleBookmark,
    saveExperimentNote,
  } = useAppState();

  const [aiQuestion, setAiQuestion] = useState('');
  const [aiReplies, setAiReplies] = useState<Array<{ q: string; a: string }>>([]);
  const [isAsking, setIsAsking] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [noteDraft, setNoteDraft] = useState(
    () => (experiment ? state.experimentNotes[experiment.id] ?? '' : ''),
  );

  if (!experiment) {
    return (
      <div className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl text-center space-y-gutter-md">
        <h1 className="font-headline text-headline-lg">Experiment Not Found</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          No syllabus item matches ID <code>{id}</code>.
        </p>
        <Link
          to="/practicals"
          className="inline-flex items-center gap-1 rounded-full bg-frame-dark text-on-frame-dark px-gutter-lg py-2 font-label text-label-md"
        >
          Return to Practical Library
        </Link>
      </div>
    );
  }

  const subject = getSubjectBySlug(experiment.subjectSlug);
  const status = state.experimentStatuses[experiment.id] ?? 'not_started';
  const checkedSteps = state.completedSteps[experiment.id] ?? [];
  const checkedReagents = state.checkedReagents[experiment.id] ?? [];
  const isBookmarked = state.bookmarkedExperimentIds.includes(experiment.id);
  const details = experiment.details;

  const handleAskAi = async (customPrompt?: string) => {
    const q = (customPrompt ?? aiQuestion).trim();
    if (!q || isAsking) return;
    setIsAsking(true);
    if (!customPrompt) setAiQuestion('');
    const provider = getActiveAiProvider();
    const answer = await provider.askAboutExperiment({ experiment, question: q });
    setAiReplies((prev) => [...prev, { q, a: answer }]);
    setIsAsking(false);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 1800);
    } catch {
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 1800);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Experiment Header Card */}
      <section aria-labelledby="experiment-title-heading" className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-sm">
          <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs font-label text-label-sm text-light-on-surface-variant">
            <Link to="/" className="hover:text-light-on-surface">Dashboard</Link>
            <span>/</span>
            <Link to="/practicals" className="hover:text-light-on-surface">Practical Library</Link>
            <span>/</span>
            <span className="text-light-on-surface font-mono">{experiment.id}</span>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleBookmark(experiment.id)}
              aria-label="Bookmark experiment"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                isBookmarked ? 'bg-pastel-yellow text-on-pastel-yellow' : 'bg-light-surface-muted text-light-on-surface hover:bg-light-outline'
              }`}
            >
              <span className={`material-symbols-outlined text-[18px] ${isBookmarked ? 'material-symbols-filled' : ''}`}>
                bookmark
              </span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share experiment"
              className="w-9 h-9 rounded-full bg-light-surface-muted text-light-on-surface flex items-center justify-center hover:bg-light-outline"
            >
              <span className="material-symbols-outlined text-[18px]">share</span>
            </button>
            {copiedNotice && <span className="font-label text-label-sm text-on-pastel-green">Link copied!</span>}
          </div>
        </div>

        <h1 id="experiment-title-heading" className="font-headline text-headline-lg sm:text-display-lg text-light-on-surface mb-gutter-md">
          {experiment.title}
        </h1>

        {/* Content Reliability & Metadata + Live Status Toggle Bar */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Chip label={`${experiment.courseCode} • Item #${experiment.syllabusItemNo}`} tone="cyan" />
            <Chip label={`Semester ${experiment.semester}`} tone="lavender" />
            <Chip label={subject.name} tone="muted" />
            <Chip label={`Syllabus p.${experiment.printedSyllabusPage}`} tone="muted" />
            <Chip
              label={details ? details.sourceBadge : 'Syllabus Indexed • Pilot Extraction Pending'}
              tone={details ? 'green' : 'yellow'}
              icon={details ? 'verified' : 'info'}
            />
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs">
            <button
              type="button"
              onClick={() =>
                setExperimentStatus(experiment.id, status === 'in_progress' ? 'not_started' : 'in_progress')
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-gutter-md py-1.5 font-label text-label-sm transition-colors ${
                status === 'in_progress'
                  ? 'bg-pastel-lavender text-on-pastel-lavender ring-1 ring-frame-dark'
                  : 'bg-light-surface-muted text-light-on-surface hover:bg-pastel-lavender/60'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">schedule</span>
              <span>{status === 'in_progress' ? 'In Progress ✓' : 'Mark as In Progress'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setExperimentStatus(experiment.id, status === 'completed' ? 'not_started' : 'completed')
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-gutter-md py-1.5 font-label text-label-sm transition-colors ${
                status === 'completed'
                  ? 'bg-pastel-green text-on-pastel-green ring-1 ring-connector-green'
                  : 'bg-frame-dark text-on-frame-dark hover:bg-frame-control'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              <span>{status === 'completed' ? 'Practical Completed ✓' : 'Mark Practical Completed'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Two-Column Body: Manual Sections (8 cols) + Learning Assistant (4 cols) */}
      <div className="grid grid-cols-12 gap-gutter-xl items-start">
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-gutter-md">
          {details ? (
            <>
              {/* Overview */}
              <section className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm">
                <header className="flex items-center gap-gutter-sm mb-gutter-xs">
                  <span className="material-symbols-outlined text-[20px]">description</span>
                  <h2 className="font-headline text-headline-md">Experiment Overview</h2>
                </header>
                <p className="font-body text-body-md text-light-on-surface-variant">{details.overview}</p>
              </section>

              {/* Aim & Principle */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
                <section className="rounded-lg bg-pastel-cyan/45 border border-light-outline p-gutter-lg">
                  <header className="flex items-center gap-gutter-sm mb-gutter-xs">
                    <span className="material-symbols-outlined text-[20px]">flag</span>
                    <h2 className="font-headline text-headline-md">Aim</h2>
                  </header>
                  <p className="font-body text-body-md text-on-pastel-cyan">{details.aim}</p>
                </section>
                <section className="rounded-lg bg-pastel-lavender/45 border border-light-outline p-gutter-lg">
                  <header className="flex items-center gap-gutter-sm mb-gutter-xs">
                    <span className="material-symbols-outlined text-[20px]">psychology</span>
                    <h2 className="font-headline text-headline-md">Principle</h2>
                  </header>
                  <p className="font-body text-body-md text-on-pastel-lavender">{details.principle}</p>
                </section>
              </div>

              {/* Apparatus & Interactive Chemicals/Reagents Checklist */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
                <section className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm">
                  <header className="flex items-center gap-gutter-sm mb-gutter-sm">
                    <span className="material-symbols-outlined text-[20px]">biotech</span>
                    <h2 className="font-headline text-headline-md">Requirements and Apparatus</h2>
                  </header>
                  <ul className="space-y-1.5 font-body text-body-md text-light-on-surface-variant list-disc pl-5">
                    {details.apparatus.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm">
                  <header className="flex items-center justify-between gap-gutter-sm mb-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="material-symbols-outlined text-[20px]">science</span>
                      <h2 className="font-headline text-headline-md">Chemicals and Reagents</h2>
                    </div>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {checkedReagents.length}/{details.reagents.length} ready
                    </span>
                  </header>
                  <ul className="space-y-2">
                    {details.reagents.map((item) => {
                      const isChecked = checkedReagents.includes(item);
                      return (
                        <li key={item}>
                          <label className="flex items-start gap-2.5 cursor-pointer rounded-md bg-light-surface border border-light-outline px-3 py-2 hover:bg-light-surface-muted/60 transition-colors">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleExperimentReagent(experiment.id, item)}
                              className="mt-1 rounded border-light-outline text-frame-dark focus:ring-frame-dark"
                            />
                            <span
                              className={`font-body text-body-sm ${
                                isChecked ? 'line-through text-light-on-surface-variant' : 'text-light-on-surface'
                              }`}
                            >
                              {item}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              </div>

              {/* Procedure — Interactive Scannable Step Checkboxes */}
              <section className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm space-y-gutter-md">
                <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-[20px]">format_list_numbered</span>
                    <h2 className="font-headline text-headline-md">Step-by-Step Procedure</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-pastel-green/70 text-on-pastel-green px-3 py-1 font-mono text-mono-sm">
                      {checkedSteps.length}/{details.procedure.length} steps checked
                    </span>
                    <span className="rounded-full bg-light-surface-muted px-3 py-1 font-mono text-mono-sm text-light-on-surface-variant">
                      ~{details.durationMinutes} min
                    </span>
                  </div>
                </header>
                <ol className="space-y-gutter-sm">
                  {details.procedure.map((step, sIdx) => {
                    const done = checkedSteps.includes(sIdx);
                    return (
                      <li key={step}>
                        <label
                          className={`flex items-start gap-gutter-md cursor-pointer rounded-md border p-gutter-md transition-colors ${
                            done
                              ? 'bg-pastel-green/25 border-connector-green/50'
                              : 'bg-light-surface border-light-outline hover:bg-light-surface-muted/50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={done}
                            onChange={() => toggleExperimentStep(experiment.id, sIdx)}
                            className="mt-1 rounded border-light-outline text-frame-dark focus:ring-frame-dark"
                          />
                          <span
                            className={`w-6 h-6 rounded-full font-mono text-mono-sm flex items-center justify-center shrink-0 mt-0.5 ${
                              done ? 'bg-connector-green text-white' : 'bg-frame-dark text-on-frame-dark'
                            }`}
                          >
                            {sIdx + 1}
                          </span>
                          <span
                            className={`font-body text-body-md ${
                              done ? 'line-through text-light-on-surface-variant' : 'text-light-on-surface'
                            }`}
                          >
                            {step}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ol>
              </section>

              {/* Observations & Result */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
                <section className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm">
                  <header className="flex items-center gap-gutter-sm mb-gutter-sm">
                    <span className="material-symbols-outlined text-[20px]">visibility</span>
                    <h2 className="font-headline text-headline-md">Observations</h2>
                  </header>
                  <ul className="space-y-1.5 font-body text-body-md text-light-on-surface-variant list-disc pl-5">
                    {details.observations.map((obs) => (
                      <li key={obs}>{obs}</li>
                    ))}
                  </ul>
                </section>
                <section className="rounded-lg bg-pastel-green/50 border border-light-outline p-gutter-lg">
                  <header className="flex items-center gap-gutter-sm mb-gutter-sm">
                    <span className="material-symbols-outlined text-[20px]">task_alt</span>
                    <h2 className="font-headline text-headline-md">Result</h2>
                  </header>
                  <p className="font-body text-body-md text-on-pastel-green">{details.result}</p>
                </section>
              </div>

              {/* Precautions & References */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
                <section className="rounded-lg bg-pastel-yellow/55 border border-light-outline p-gutter-lg">
                  <header className="flex items-center gap-gutter-sm mb-gutter-sm">
                    <span className="material-symbols-outlined text-[20px]">warning</span>
                    <h2 className="font-headline text-headline-md">Precautions</h2>
                  </header>
                  <ul className="space-y-1.5 font-body text-body-md text-on-pastel-yellow list-disc pl-5">
                    {details.precautions.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </section>
                <section className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm">
                  <header className="flex items-center gap-gutter-sm mb-gutter-sm">
                    <span className="material-symbols-outlined text-[20px]">menu_book</span>
                    <h2 className="font-headline text-headline-md">References</h2>
                  </header>
                  <ul className="space-y-1.5 font-body text-body-sm text-light-on-surface-variant list-disc pl-5">
                    {details.references.map((ref) => (
                      <li key={ref}>{ref}</li>
                    ))}
                  </ul>
                </section>
              </div>
            </>
          ) : (
            <section className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl space-y-gutter-md">
              <div className="flex items-center gap-2 text-on-pastel-yellow bg-pastel-yellow rounded-md p-gutter-md">
                <span className="material-symbols-outlined text-[20px]">pending_actions</span>
                <div>
                  <div className="font-title text-title-md">Pilot Content Depth Notice</div>
                  <p className="font-body text-body-sm">
                    This syllabus practical is indexed from <code>Experiment_Master_v1.xlsx</code>. Full Aim/Procedure manual mapping is currently populated for the 24 pilot experiments (BP208P, BP111P limit tests, BP107P pilot items), as scanned PDFs are awaiting OCR.
                  </p>
                </div>
              </div>
              <div className="space-y-1">
                <h2 className="font-headline text-headline-md">Official Syllabus Metadata</h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  <strong>Course:</strong> {experiment.courseCode} — {experiment.practicalSubject}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  <strong>Printed Syllabus Page:</strong> p.{experiment.printedSyllabusPage}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  <strong>Extraction Note:</strong> {experiment.extractionNote}
                </p>
              </div>
            </section>
          )}

          {/* Personal Lab Notes (persisted in localStorage) */}
          <section className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm space-y-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md">My Lab Record Notes</h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">Saved in localStorage</span>
            </div>
            <textarea
              rows={3}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Write personal lab observations, titration readings, or viva reminders..."
              className="w-full rounded-md border border-light-outline bg-light-surface p-gutter-md font-body text-body-md focus:border-light-primary focus:ring-0"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => saveExperimentNote(experiment.id, noteDraft)}
                className="rounded-full bg-light-surface-muted hover:bg-light-outline px-gutter-lg py-1.5 font-label text-label-sm"
              >
                Save Lab Note
              </button>
            </div>
          </section>

          {/* Bottom Action Bar */}
          <section aria-label="Experiment Actions" className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() =>
                  setExperimentStatus(experiment.id, status === 'in_progress' ? 'not_started' : 'in_progress')
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-gutter-lg py-gutter-sm font-label text-label-md transition-colors ${
                  status === 'in_progress'
                    ? 'bg-pastel-lavender text-on-pastel-lavender ring-1 ring-frame-dark'
                    : 'bg-light-surface-muted text-light-on-surface hover:bg-pastel-lavender/60'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">schedule</span>
                <span>{status === 'in_progress' ? 'In Progress ✓' : 'Mark as In Progress'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setExperimentStatus(experiment.id, status === 'completed' ? 'not_started' : 'completed')
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-gutter-lg py-gutter-sm font-label text-label-md transition-colors ${
                  status === 'completed'
                    ? 'bg-pastel-green text-on-pastel-green ring-1 ring-connector-green'
                    : 'bg-light-surface-muted text-light-on-surface hover:bg-pastel-green'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>{status === 'completed' ? 'Practical Completed ✓' : 'Mark Practical Completed'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Link
                to={`/viva?subject=${encodeURIComponent(subject.name)}`}
                className="inline-flex items-center gap-1 rounded-full bg-frame-dark text-on-frame-dark px-gutter-lg py-gutter-sm font-label text-label-md"
              >
                <span className="material-symbols-outlined text-[16px]">record_voice_over</span>
                <span>Practice Viva</span>
              </Link>
              <Link
                to="/calculations"
                className="inline-flex items-center gap-1 rounded-full bg-light-surface-muted text-light-on-surface px-gutter-md py-gutter-sm font-label text-label-md hover:bg-light-outline"
              >
                <span className="material-symbols-outlined text-[16px]">calculate</span>
                <span>Calculations</span>
              </Link>
            </div>
          </section>
        </div>

        {/* Right Sidebar — Learning Assistant (4 cols) */}
        <aside className="col-span-12 lg:col-span-4 rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl shadow-ambient sticky top-4 flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-pastel-lavender text-on-pastel-lavender flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">smart_toy</span>
              </span>
              <div>
                <h2 className="font-headline text-headline-md">Learning Assistant</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">Ask AI about this experiment</p>
              </div>
            </div>
          </header>

          {/* Quick Suggested Prompts */}
          <div className="flex flex-wrap gap-1.5">
            {[
              'Explain the principle simply',
              'List key precautions',
              'Give likely viva questions',
              'Required reagents?',
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleAskAi(prompt)}
                className="rounded-full bg-light-surface-muted hover:bg-pastel-cyan px-3 py-1 font-label text-label-sm transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Replies Thread */}
          <div className="space-y-gutter-sm max-h-80 overflow-y-auto">
            {aiReplies.length === 0 ? (
              <div className="rounded-md bg-light-surface border border-light-outline p-gutter-md font-body text-body-sm text-light-on-surface-variant">
                Ask any doubt about apparatus, reagent roles, reactions, or viva questions for{' '}
                <strong>{experiment.courseCode}</strong>.
              </div>
            ) : (
              aiReplies.map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="rounded-md bg-frame-dark text-on-frame-dark px-gutter-md py-2 font-body text-body-sm ml-4">
                    {item.q}
                  </div>
                  <div className="rounded-md bg-pastel-lavender/40 text-light-on-surface px-gutter-md py-2 font-body text-body-sm whitespace-pre-line">
                    {item.a}
                  </div>
                </div>
              ))
            )}
            {isAsking && (
              <div className="font-label text-label-sm text-light-on-surface-variant animate-pulse">
                Generating curriculum-grounded explanation...
              </div>
            )}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskAi();
            }}
            className="flex items-center gap-2 pt-gutter-xs"
          >
            <input
              type="text"
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder="Ask AI about this experiment..."
              className="flex-1 rounded-full border border-light-outline bg-light-surface px-gutter-md py-2 font-body text-body-sm focus:border-light-primary focus:ring-0"
            />
            <button
              type="submit"
              disabled={isAsking}
              aria-label="Send question"
              className="w-9 h-9 rounded-full bg-frame-dark text-on-frame-dark flex items-center justify-center shrink-0 hover:bg-frame-control"
            >
              <span className="material-symbols-outlined text-[18px]">send</span>
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};

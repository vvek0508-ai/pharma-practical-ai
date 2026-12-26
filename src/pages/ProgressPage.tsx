import React from 'react';
import { Link } from 'react-router-dom';
import { Chip, StatTile } from '../components/ui/Primitives';
import { useAppState } from '../context/AppStateContext';
import {
  COURSE_COVERAGE,
  EXPERIMENTS,
  PILOT_AUDIT,
  SUBJECTS,
  getExperimentById,
} from '../data/pharmaCatalog';

export const ProgressPage: React.FC = () => {
  const { state } = useAppState();

  const completedCount = EXPERIMENTS.filter((e) => state.experimentStatuses[e.id] === 'completed').length;
  const inProgressCount = EXPERIMENTS.filter((e) => state.experimentStatuses[e.id] === 'in_progress').length;
  const completionPct = Math.round((completedCount / EXPERIMENTS.length) * 100);

  const vivaAvg =
    state.vivaHistory.length > 0
      ? (
          state.vivaHistory.reduce((acc, s) => acc + s.averageScore, 0) / state.vivaHistory.length
        ).toFixed(1)
      : '—';

  const subjectStats = SUBJECTS.map((subj) => {
    const items = EXPERIMENTS.filter((e) => e.subjectSlug === subj.slug);
    const done = items.filter((e) => state.experimentStatuses[e.id] === 'completed').length;
    const inProg = items.filter((e) => state.experimentStatuses[e.id] === 'in_progress').length;
    const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
    return { subj, total: items.length, done, inProg, pct };
  });

  const bookmarkedExperiments = state.bookmarkedExperimentIds
    .map((id) => getExperimentById(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header matching Dashboard visual language */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-display-lg text-light-on-surface">My Progress</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Live mastery tracking across B.Pharm practicals, viva evaluations, and pharmaceutical calculations (stored locally).
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <Chip label={`${completionPct}% Syllabus Completed`} tone="green" icon="trending_up" />
          <Link
            to="/practicals"
            className="rounded-full bg-frame-dark text-on-frame-dark px-gutter-lg py-2 font-label text-label-md"
          >
            Continue Practicals
          </Link>
        </div>
      </section>

      {/* Top Pastel KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <StatTile value={completedCount} label="Practicals Completed" tone="green" />
        <StatTile value={inProgressCount} label="In Progress" tone="lavender" />
        <StatTile value={`${vivaAvg}/10`} label="Viva Avg Score" tone="cyan" />
        <StatTile value={state.calculationHistory.length} label="Calculations Run" tone="yellow" />
      </section>

      {/* 3-Column Bento matching Dashboard composition */}
      <div className="grid grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Subject Mastery Breakdown (6 cols) */}
        <section className="col-span-12 lg:col-span-6 rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl shadow-ambient space-y-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md">Subject Mastery Breakdown</h2>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">{EXPERIMENTS.length} items</span>
          </div>

          <div className="space-y-gutter-md">
            {subjectStats.map(({ subj, total, done, inProg, pct }) => (
              <div key={subj.slug} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to={`/practicals?subject=${subj.slug}`}
                    className="flex items-center gap-2 font-label text-label-md hover:underline"
                  >
                    <span className={`w-7 h-7 rounded-full ${subj.pastelBg} ${subj.pastelText} flex items-center justify-center`}>
                      <span className="material-symbols-outlined text-[16px]">{subj.icon}</span>
                    </span>
                    <span>{subj.name}</span>
                  </Link>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {total > 0 ? `${done}/${total} done (${inProg} active)` : 'Sem III–VIII Index'}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-light-surface-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-connector-green transition-all duration-300"
                    style={{ width: `${Math.max(pct, total > 0 && inProg > 0 ? 8 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Center: Bookmarks + Recent Viva & Calculations (3 cols) */}
        <section className="col-span-12 lg:col-span-3 flex flex-col gap-gutter-md">
          <div className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm space-y-gutter-sm">
            <h2 className="font-headline text-headline-md">Bookmarked Practicals</h2>
            {bookmarkedExperiments.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Bookmark experiments inside Experiment Details to pin them here.
              </p>
            ) : (
              <ul className="space-y-2">
                {bookmarkedExperiments.map((exp) => (
                  <li key={exp.id}>
                    <Link
                      to={`/practicals/${exp.id}`}
                      className="block rounded-md bg-light-surface border border-light-outline p-gutter-sm hover:bg-light-surface-muted transition-colors"
                    >
                      <div className="font-mono text-mono-sm text-light-on-surface-variant">{exp.id}</div>
                      <div className="font-label text-label-md text-light-on-surface line-clamp-2">{exp.title}</div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-lg bg-pastel-lavender/60 text-on-pastel-lavender p-gutter-lg shadow-sm space-y-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md">Recent Viva History</h2>
              <Link to="/viva" className="font-label text-label-sm underline">Practice →</Link>
            </div>
            <ul className="space-y-2">
              {state.vivaHistory.slice(0, 3).map((rec) => (
                <li key={rec.id} className="rounded-md bg-light-surface-card/80 p-gutter-sm text-light-on-surface">
                  <div className="flex items-center justify-between font-label text-label-sm">
                    <span>{rec.subject}</span>
                    <span className="font-mono">{rec.averageScore.toFixed(1)}/10</span>
                  </div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">{rec.date}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Right: Syllabus Coverage & Pilot Audit Transparency (3 cols) */}
        <section className="col-span-12 lg:col-span-3 flex flex-col gap-gutter-md">
          <div className="rounded-lg bg-pastel-cyan/60 text-on-pastel-cyan p-gutter-lg shadow-sm space-y-gutter-sm">
            <h2 className="font-title text-title-md">Syllabus Extraction Status</h2>
            <p className="font-body text-body-sm">
              Tracked from <code>Experiment_Master_v1.xlsx</code> across Semesters I–VIII:
            </p>
            <ul className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
              {COURSE_COVERAGE.map((c) => (
                <li
                  key={`${c.semester}-${c.code}`}
                  className="rounded-md bg-light-surface-card/85 p-2 text-light-on-surface flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] text-light-on-surface-variant">
                      Sem {c.semester} • {c.code}
                    </div>
                    <div className="font-label text-label-sm truncate">{c.courseName}</div>
                  </div>
                  <Chip
                    label={c.extractionStatus}
                    tone={
                      c.extractionStatus === 'Extracted'
                        ? 'green'
                        : c.extractionStatus === 'Partial'
                          ? 'yellow'
                          : 'muted'
                    }
                  />
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm space-y-2">
            <h2 className="font-title text-title-md">Pilot Audit Snapshot</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {PILOT_AUDIT.filter((p) => p.extractionStatus === 'Text-readable').length} of {PILOT_AUDIT.length} pilot manuals are text-readable; scanned manuals remain flagged for OCR.
            </p>
            <Link to="/calculations" className="inline-block font-label text-label-sm underline">
              View Calculation History ({state.calculationHistory.length}) →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

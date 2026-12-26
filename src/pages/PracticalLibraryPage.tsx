import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Chip, SearchBar } from '../components/ui/Primitives';
import { useAppState } from '../context/AppStateContext';
import {
  COURSES,
  ELECTIVES,
  EXPERIMENTS,
  SEMESTER_SUMMARIES,
  SUBJECTS,
  getSubjectBySlug,
} from '../data/pharmaCatalog';
import type { Experiment, SubjectSlug } from '../types/pharma';

type ProgressFilter = 'all' | 'pilot' | 'completed' | 'in_progress';

export const PracticalLibraryPage: React.FC = () => {
  const { state, setExperimentStatus } = useAppState();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') ?? '';
  const initialSubject = (searchParams.get('subject') as SubjectSlug | 'all') || 'all';
  const initialFilter = (searchParams.get('filter') as ProgressFilter) || 'all';
  const initialSemParam = searchParams.get('sem');

  const [query, setQuery] = useState(initialQuery);
  const [selectedSem, setSelectedSem] = useState<number | 'all'>(
    initialSemParam ? Number(initialSemParam) : 'all',
  );
  const [selectedSubject, setSelectedSubject] = useState<SubjectSlug | 'all'>(initialSubject);
  const [progressFilter, setProgressFilter] = useState<ProgressFilter>(initialFilter);
  const [previewExp, setPreviewExp] = useState<Experiment>(EXPERIMENTS.find((e) => e.id === 'BP111P-1') ?? EXPERIMENTS[0]);

  const filteredExperiments = useMemo(() => {
    const ql = query.trim().toLowerCase();
    return EXPERIMENTS.filter((exp) => {
      if (selectedSem !== 'all' && Number(exp.semester) !== Number(selectedSem)) return false;
      if (selectedSubject !== 'all' && exp.subjectSlug !== selectedSubject) return false;
      const status = state.experimentStatuses[exp.id] ?? 'not_started';
      if (progressFilter === 'pilot' && !exp.hasPilotDetails) return false;
      if (progressFilter === 'completed' && status !== 'completed') return false;
      if (progressFilter === 'in_progress' && status !== 'in_progress') return false;
      if (ql) {
        const hay = `${exp.courseCode} ${exp.practicalSubject} ${exp.title} ${exp.extractionNote}`.toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });
  }, [query, selectedSem, selectedSubject, progressFilter, state.experimentStatuses]);

  const activePreviewExp = useMemo(() => {
    if (filteredExperiments.length === 0) return null;
    if (filteredExperiments.some((e) => e.id === previewExp?.id)) return previewExp;
    return filteredExperiments[0];
  }, [filteredExperiments, previewExp]);

  const activeSemesterCourses = useMemo(() => {
    return COURSES.filter((c) => {
      if (selectedSem !== 'all' && Number(c.semester) !== Number(selectedSem)) return false;
      if (selectedSubject !== 'all' && c.subjectSlug !== selectedSubject) return false;
      return true;
    });
  }, [selectedSem, selectedSubject]);

  const selectSemester = (sem: number | 'all') => {
    setSelectedSem(sem);
    const next = new URLSearchParams(searchParams);
    if (sem === 'all') next.delete('sem');
    else next.set('sem', String(sem));
    setSearchParams(next, { replace: true });
  };

  const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Top Heading + Search */}
      <section aria-labelledby="practical-library-heading" className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div>
            <h1 id="practical-library-heading" className="font-headline text-display-lg text-light-on-surface">
              Practical Library
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Browse all 98 B.Pharm NEP-2020 syllabus practicals (Sem I–II extracted) & 45 curriculum courses across Semesters I–VIII.
            </p>
          </div>
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search practicals, codes (BP111P), or topics..."
            className="w-full md:w-96"
            inputId="library-search-input"
          />
        </div>

        {/* Custom Practical PDF Study Banner */}
        <div className="rounded-lg bg-pastel-cyan/55 border border-light-outline p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-9 h-9 rounded-full bg-light-surface-card text-on-pastel-cyan flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">upload_file</span>
            </span>
            <div>
              <div className="font-title text-title-md text-on-pastel-cyan">
                Have your own college practical PDF manual?
              </div>
              <p className="font-body text-body-sm text-on-pastel-cyan/90">
                Upload any .pdf in My Practical PDF to preview pages, extract reagents, or get Hinglish explanations.
              </p>
            </div>
          </div>
          <Link
            to="/pdf-study"
            className="rounded-full bg-frame-dark text-on-frame-dark px-gutter-lg py-1.5 font-label text-label-sm hover:bg-frame-control shrink-0"
          >
            Open My Practical PDF →
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md rounded-lg bg-light-surface-card border border-light-outline p-gutter-md shadow-sm">
          {/* Semester Pills */}
          <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Semester Filter">
            <Chip label="All Sem" active={selectedSem === 'all'} onClick={() => selectSemester('all')} />
            {roman.map((r, idx) => (
              <Chip
                key={r}
                label={`Sem ${r}`}
                active={selectedSem === idx + 1}
                onClick={() => selectSemester(idx + 1)}
              />
            ))}
          </div>

          {/* Subject Dropdown + Status Chips */}
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <select
              aria-label="Filter by subject"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value as SubjectSlug | 'all')}
              className="rounded-full border border-light-outline bg-light-surface px-gutter-md py-1.5 font-label text-label-sm text-light-on-surface focus:border-light-primary focus:ring-0"
            >
              <option value="all">All 8 Subjects</option>
              {SUBJECTS.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>

            <Chip
              label="All"
              tone="cyan"
              active={progressFilter === 'all'}
              onClick={() => setProgressFilter('all')}
            />
            <Chip
              label="Pilot Complete (24)"
              tone="green"
              active={progressFilter === 'pilot'}
              onClick={() => setProgressFilter('pilot')}
            />
            <Chip
              label="Completed"
              tone="green"
              active={progressFilter === 'completed'}
              onClick={() => setProgressFilter('completed')}
            />
            <Chip
              label="In Progress"
              tone="lavender"
              active={progressFilter === 'in_progress'}
              onClick={() => setProgressFilter('in_progress')}
            />
          </div>
        </div>
      </section>

      {/* Semester I–VIII Overview Grid */}
      <section aria-labelledby="semester-grid-heading" className="flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <h2 id="semester-grid-heading" className="font-headline text-headline-lg text-light-on-surface">
            B.Pharm Semesters I–VIII
          </h2>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Click a semester card to filter practicals &amp; curriculum courses
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          {SEMESTER_SUMMARIES.map((s, idx) => {
            const isSelected = selectedSem === s.semester;
            return (
              <div
                key={s.semester}
                className={`rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm border transition-all bg-white ${
                  isSelected
                    ? 'border-frame-dark ring-1 ring-frame-dark shadow-ambient'
                    : 'border-light-outline hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-headline text-headline-md">Semester {roman[idx]}</h3>
                    <span className="font-mono text-mono-sm opacity-75">{s.courses.length} courses</span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {s.experimentCount > 0
                      ? `${s.experimentCount} syllabus practicals (${s.pilotCount} pilot full manuals)`
                      : `Course index loaded • experiment list pending syllabus extraction`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => selectSemester(isSelected ? 'all' : s.semester)}
                  className="w-full rounded-full bg-light-surface border border-light-outline text-light-on-surface py-1.5 font-label text-label-md shadow-sm hover:bg-light-surface-muted transition-colors"
                >
                  {isSelected ? 'Show All Semesters' : `Explore Semester ${roman[idx]}`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Subject Library (8 Subject Cards) */}
      <section aria-labelledby="subject-library-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 id="subject-library-heading" className="font-headline text-headline-lg text-light-on-surface">
            Subject Library
          </h2>
          {selectedSubject !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedSubject('all')}
              className="font-label text-label-sm underline"
            >
              Clear Subject Filter
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-gutter-sm">
          {SUBJECTS.map((subj) => {
            const active = selectedSubject === subj.slug;
            return (
              <button
                key={subj.slug}
                type="button"
                onClick={() => setSelectedSubject(active ? 'all' : subj.slug)}
                className={`text-left rounded-md p-gutter-md border transition-all flex flex-col justify-between gap-2 ${
                  active
                    ? `${subj.pastelBg} ${subj.pastelText} border-frame-dark shadow-sm`
                    : 'bg-light-surface-card border-light-outline hover:bg-light-surface-muted'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{subj.icon}</span>
                <div>
                  <div className="font-label text-label-md leading-snug">{subj.shortName}</div>
                  <div className="font-mono text-[11px] opacity-75">{subj.pdfCount} PDFs</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Experiments List (8 cols) + Practical Preview Panel (4 cols) */}
      <div className="grid grid-cols-12 gap-gutter-xl items-start">
        <section aria-label="Syllabus Experiments" className="col-span-12 lg:col-span-8 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Syllabus Experiments ({filteredExperiments.length})
            </h2>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Source: Experiment_Master_v1.xlsx & Pilot_Audit_v1.xlsx
            </span>
          </div>

          {filteredExperiments.length === 0 ? (
            <div className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl text-center space-y-2">
              <p className="font-title text-title-md">No syllabus items match the current filters.</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Note: Detailed experiment rows in Experiment_Master_v1 currently cover Semesters I–II; Semesters III–VIII display at the course index level below.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedSubject('all');
                  setProgressFilter('all');
                  selectSemester('all');
                }}
                className="rounded-full bg-frame-dark text-on-frame-dark px-gutter-lg py-1.5 font-label text-label-sm"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-gutter-sm max-h-[680px] overflow-y-auto pr-1">
              {filteredExperiments.map((exp) => {
                const status = state.experimentStatuses[exp.id] ?? 'not_started';
                const subj = getSubjectBySlug(exp.subjectSlug);
                const isSelected = previewExp?.id === exp.id;
                return (
                  <article
                    key={exp.id}
                    onClick={() => setPreviewExp(exp)}
                    className={`cursor-pointer rounded-lg p-gutter-md border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md ${
                      isSelected
                        ? 'bg-light-surface-card border-frame-dark shadow-ambient'
                        : 'bg-light-surface-card border-light-outline hover:bg-light-surface-muted/50'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-mono-sm rounded-full bg-light-surface-muted px-2 py-0.5">
                          {exp.courseCode} #{exp.syllabusItemNo}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 font-label text-label-sm ${subj.pastelBg} ${subj.pastelText}`}>
                          Sem {exp.semester} • {subj.shortName}
                        </span>
                        {exp.hasPilotDetails ? (
                          <Chip label="Full Pilot Manual" tone="green" />
                        ) : (
                          <Chip label="Syllabus Indexed" tone="muted" />
                        )}
                      </div>
                      <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                        {exp.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {exp.practicalSubject} • Syllabus p.{exp.printedSyllabusPage}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExperimentStatus(exp.id, status === 'in_progress' ? 'not_started' : 'in_progress');
                        }}
                        title="Mark as In Progress"
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-label text-label-sm transition-colors ${
                          status === 'in_progress'
                            ? 'bg-pastel-lavender text-on-pastel-lavender ring-1 ring-frame-dark'
                            : 'bg-light-surface-muted text-light-on-surface hover:bg-pastel-lavender/60'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]">schedule</span>
                        <span>{status === 'in_progress' ? 'In Progress' : 'In Progress'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExperimentStatus(exp.id, status === 'completed' ? 'not_started' : 'completed');
                        }}
                        title="Mark Practical Completed"
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-label text-label-sm transition-colors ${
                          status === 'completed'
                            ? 'bg-pastel-green text-on-pastel-green ring-1 ring-connector-green'
                            : 'bg-light-surface-muted text-light-on-surface hover:bg-pastel-green/70'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]">check_circle</span>
                        <span>{status === 'completed' ? 'Completed ✓' : 'Mark Completed'}</span>
                      </button>

                      <Link
                        to={`/practicals/${exp.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-full bg-frame-dark text-on-frame-dark px-gutter-md py-1.5 font-label text-label-sm hover:bg-frame-control"
                      >
                        <span>Open</span>
                        <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Course Index for Selected Semester (especially Sem III–VIII) */}
          <div className="mt-gutter-md rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg">
            <div className="flex items-center justify-between mb-gutter-sm">
              <h3 className="font-headline text-headline-md">
                NEP-2020 Course Index ({activeSemesterCourses.length} Courses)
              </h3>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">Curriculum_Master_v1</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm max-h-64 overflow-y-auto pr-1">
              {activeSemesterCourses.map((c) => (
                <div
                  key={`${c.semester}-${c.code}`}
                  className="rounded-md bg-light-surface border border-light-outline p-gutter-sm flex items-start justify-between gap-2"
                >
                  <div>
                    <div className="font-mono text-mono-sm text-light-on-surface-variant">
                      Sem {c.semester} • {c.code} • {c.type}
                    </div>
                    <div className="font-label text-label-md text-light-on-surface">{c.title}</div>
                  </div>
                  <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                    {c.credits} Cr
                  </span>
                </div>
              ))}
            </div>
            {ELECTIVES.some((el) => selectedSem === 'all' || el.semester === selectedSem) && (
              <div className="mt-gutter-md pt-gutter-sm border-t border-light-outline">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Practical Electives:{' '}
                </span>
                <span className="font-body text-body-sm text-light-on-surface">
                  {ELECTIVES.filter((el) => selectedSem === 'all' || el.semester === selectedSem)
                    .map((el) => `Sem ${el.semester} ${el.familyCode} (${el.options.join(', ')})`)
                    .join(' • ')}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Practical Preview Drawer (4 cols) */}
        <aside
          aria-label="Practical Preview"
          className="col-span-12 lg:col-span-4 rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl shadow-ambient sticky top-4 flex flex-col gap-gutter-md"
        >
          {!activePreviewExp ? (
            <div className="py-6 text-center space-y-2">
              <span className="material-symbols-outlined text-[28px] text-light-on-surface-variant">
                filter_list_off
              </span>
              <h2 className="font-headline text-headline-md">No Matching Practical</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Adjust semester or subject filters to inspect a practical manual.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant">
                  Practical Preview
                </span>
                <span className="font-mono text-mono-sm">{activePreviewExp.id}</span>
              </div>

              <h2 className="font-headline text-headline-md text-light-on-surface">{activePreviewExp.title}</h2>

              <div className="flex flex-wrap gap-1.5">
                <Chip label={`Semester ${activePreviewExp.semester}`} tone="cyan" />
                <Chip label={`Page ${activePreviewExp.printedSyllabusPage}`} tone="muted" />
                <Chip
                  label={activePreviewExp.hasPilotDetails ? 'Full Manual Available' : 'Syllabus Only'}
                  tone={activePreviewExp.hasPilotDetails ? 'green' : 'yellow'}
                />
              </div>

              {activePreviewExp.details ? (
                <div className="space-y-gutter-sm">
                  <div className="rounded-md bg-light-surface p-gutter-md border border-light-outline">
                    <div className="font-label text-label-sm text-light-on-surface-variant mb-1">Aim</div>
                    <p className="font-body text-body-sm text-light-on-surface">{activePreviewExp.details.aim}</p>
                  </div>
                  <div className="rounded-md bg-pastel-cyan/50 p-gutter-md text-on-pastel-cyan">
                    <div className="font-label text-label-sm mb-1">Key Principle</div>
                    <p className="font-body text-body-sm">{activePreviewExp.details.principle}</p>
                  </div>
                  <div className="flex items-center justify-between font-body text-body-sm text-light-on-surface-variant">
                    <span>Est. Lab Time: {activePreviewExp.details.durationMinutes} min</span>
                    <span>{activePreviewExp.details.difficulty}</span>
                  </div>
                </div>
              ) : (
                <div className="rounded-md bg-pastel-yellow/50 text-on-pastel-yellow p-gutter-md space-y-1">
                  <div className="font-label text-label-md">Syllabus Extraction Note</div>
                  <p className="font-body text-body-sm">{activePreviewExp.extractionNote}</p>
                </div>
              )}

              <div className="flex flex-col gap-2 pt-gutter-xs">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const cur = state.experimentStatuses[activePreviewExp.id] ?? 'not_started';
                      setExperimentStatus(activePreviewExp.id, cur === 'in_progress' ? 'not_started' : 'in_progress');
                    }}
                    className={`rounded-full py-1.5 font-label text-label-sm transition-colors ${
                      state.experimentStatuses[activePreviewExp.id] === 'in_progress'
                        ? 'bg-pastel-lavender text-on-pastel-lavender ring-1 ring-frame-dark'
                        : 'bg-light-surface-muted text-light-on-surface hover:bg-pastel-lavender/60'
                    }`}
                  >
                    {state.experimentStatuses[activePreviewExp.id] === 'in_progress' ? 'In Progress ✓' : 'Mark In Progress'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const cur = state.experimentStatuses[activePreviewExp.id] ?? 'not_started';
                      setExperimentStatus(activePreviewExp.id, cur === 'completed' ? 'not_started' : 'completed');
                    }}
                    className={`rounded-full py-1.5 font-label text-label-sm transition-colors ${
                      state.experimentStatuses[activePreviewExp.id] === 'completed'
                        ? 'bg-pastel-green text-on-pastel-green ring-1 ring-connector-green'
                        : 'bg-light-surface-muted text-light-on-surface hover:bg-pastel-green/70'
                    }`}
                  >
                    {state.experimentStatuses[activePreviewExp.id] === 'completed' ? 'Completed ✓' : 'Mark Completed'}
                  </button>
                </div>
                <Link
                  to={`/practicals/${activePreviewExp.id}`}
                  className="w-full text-center rounded-full bg-frame-dark text-on-frame-dark py-2.5 font-label text-label-md hover:bg-frame-control transition-colors"
                >
                  Open Full Experiment Sheet
                </Link>
                <Link
                  to={`/tutor?topic=${encodeURIComponent(activePreviewExp.title)}&sem=${activePreviewExp.semester}`}
                  className="w-full text-center rounded-full bg-pastel-lavender text-on-pastel-lavender py-2 font-label text-label-md hover:opacity-90 transition-opacity"
                >
                  Ask AI Tutor About This Topic
                </Link>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};

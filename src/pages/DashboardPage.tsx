import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Chip, SearchBar, StatTile } from '../components/ui/Primitives';
import { useAppState } from '../context/AppStateContext';
import { EXPERIMENTS, SUBJECTS } from '../data/pharmaCatalog';

export const DashboardPage: React.FC = () => {
  const { state } = useAppState();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const completedCount = EXPERIMENTS.filter((e) => state.experimentStatuses[e.id] === 'completed').length;
  const inProgressCount = EXPERIMENTS.filter((e) => state.experimentStatuses[e.id] === 'in_progress').length;
  const pilotCount = EXPERIMENTS.filter((e) => e.hasPilotDetails).length;

  const handleSearch = () => {
    const q = searchQuery.trim();
    navigate(q ? `/practicals?q=${encodeURIComponent(q)}` : '/practicals');
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Clean Overview Header + Search */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-display-lg text-light-on-surface">
            Welcome back, {state.studentName}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {state.studentSemesterLabel} • B.Pharm NEP-2020 Practicals, Viva &amp; Calculations
          </p>
        </div>
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          onSubmit={handleSearch}
          placeholder="Search 98 practicals or subjects..."
          className="w-full md:w-80"
          inputId="dashboard-search-input"
        />
      </section>

      {/* Clean 4-Stat KPI Row */}
      <section aria-label="Learning Progress" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <StatTile value={EXPERIMENTS.length} label="Total Practicals" tone="cyan" onClick={() => navigate('/practicals')} />
        <StatTile value={completedCount} label="Completed" tone="green" onClick={() => navigate('/progress')} />
        <StatTile value={inProgressCount} label="In Progress" tone="lavender" onClick={() => navigate('/progress')} />
        <StatTile value={pilotCount} label="Full Manuals Ready" tone="yellow" onClick={() => navigate('/practicals?filter=pilot')} />
      </section>

      {/* Main Clean 2-Column Grid */}
      <div className="grid grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Guided Learning Plan (8 cols) */}
        <section aria-labelledby="learning-plan-heading" className="col-span-12 lg:col-span-8 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 id="learning-plan-heading" className="font-headline text-headline-md text-light-on-surface">
              My Learning Plan
            </h2>
            <Link
              to="/practicals"
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center gap-1"
            >
              <span>Browse all 98</span>
              <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <article className="rounded-lg bg-white border border-light-outline p-gutter-lg shadow-ambient flex flex-col justify-between gap-gutter-md">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">BP107P • Sem I</span>
                  <Chip label="Completed" tone="green" />
                </div>
                <h3 className="font-title text-title-md text-light-on-surface mb-1">
                  Pharmaceutical Calculations &amp; Dilution
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Alligation, dilution ratios, Simple Syrup IP, WHO ORS &amp; Lugol’s solution.
                </p>
              </div>
              <Link to="/practicals/BP107P-1" className="font-label text-label-sm text-light-on-surface hover:underline">
                Open Experiment →
              </Link>
            </article>

            <article className="rounded-lg bg-white border border-light-outline p-gutter-lg shadow-ambient flex flex-col justify-between gap-gutter-md">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">BP111P • Sem I</span>
                  <Chip label="5 Limit Tests" tone="cyan" />
                </div>
                <h3 className="font-title text-title-md text-light-on-surface mb-1">
                  IP Limit Tests (Cl⁻, SO₄²⁻, Fe, Pb, As)
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Official Indian Pharmacopoeia procedures, Nessler cylinder &amp; Gutzeit manuals.
                </p>
              </div>
              <Link to="/practicals/BP111P-1" className="font-label text-label-sm text-light-on-surface hover:underline">
                Open Limit Tests →
              </Link>
            </article>

            <article className="rounded-lg bg-white border border-light-outline p-gutter-lg shadow-ambient flex flex-col justify-between gap-gutter-md">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">BP208P • Sem II</span>
                  <Chip label="In Progress" tone="lavender" />
                </div>
                <h3 className="font-title text-title-md text-light-on-surface mb-1">
                  Human Anatomy &amp; Clinical Physiology
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  15 complete manuals covering cranial nerves, spirometry, reflexes, BMI &amp; BLS CPR.
                </p>
              </div>
              <Link to="/practicals/BP208P-11" className="font-label text-label-sm text-light-on-surface hover:underline">
                Resume Practical →
              </Link>
            </article>

            <article className="rounded-lg bg-white border border-light-outline p-gutter-lg shadow-ambient flex flex-col justify-between gap-gutter-md">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">AI Study Tool</span>
                  <Chip label="Upload PDF" tone="muted" />
                </div>
                <h3 className="font-title text-title-md text-light-on-surface mb-1">
                  My Practical PDF Assistant
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Upload any college manual PDF to simplify steps, generate viva questions, or explain in Hinglish.
                </p>
              </div>
              <Link to="/pdf-study" className="font-label text-label-sm text-light-on-surface hover:underline">
                Upload PDF →
              </Link>
            </article>
          </div>

          {/* Clean Subject Quick Grid */}
          <div className="pt-gutter-sm space-y-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">Subjects</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
              {SUBJECTS.map((subj) => (
                <Link
                  key={subj.slug}
                  to={`/practicals?subject=${subj.slug}`}
                  className="rounded-md bg-white border border-light-outline p-gutter-md hover:border-slate-300 transition-colors flex items-center gap-2.5 shadow-ambient"
                >
                  <span className="w-8 h-8 rounded-md bg-light-surface-muted text-light-on-surface flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[17px]">{subj.icon}</span>
                  </span>
                  <div className="min-w-0">
                    <div className="font-label text-label-md text-light-on-surface truncate">
                      {subj.shortName}
                    </div>
                    <div className="font-body text-[11px] text-light-on-surface-variant">
                      {subj.pdfCount} manual{subj.pdfCount > 1 ? 's' : ''}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Clean Study Shortcuts & Sample Schedule (4 cols) */}
        <aside aria-label="Study Tools & Schedule" className="col-span-12 lg:col-span-4 flex flex-col gap-gutter-md">
          <div className="rounded-lg bg-white border border-light-outline p-gutter-lg shadow-ambient space-y-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">Quick Tools</h2>
            <div className="space-y-2">
              <Link
                to="/tutor"
                className="flex items-center justify-between rounded-md bg-light-surface border border-light-outline px-gutter-md py-2.5 hover:bg-light-surface-muted transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-light-on-surface">smart_toy</span>
                  <span className="font-label text-label-md">Ask AI Tutor</span>
                </div>
                <span className="material-symbols-outlined text-[16px] text-light-on-surface-variant">chevron_right</span>
              </Link>
              <Link
                to="/viva"
                className="flex items-center justify-between rounded-md bg-light-surface border border-light-outline px-gutter-md py-2.5 hover:bg-light-surface-muted transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-light-on-surface">record_voice_over</span>
                  <span className="font-label text-label-md">Viva Simulator</span>
                </div>
                <span className="material-symbols-outlined text-[16px] text-light-on-surface-variant">chevron_right</span>
              </Link>
              <Link
                to="/calculations"
                className="flex items-center justify-between rounded-md bg-light-surface border border-light-outline px-gutter-md py-2.5 hover:bg-light-surface-muted transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-light-on-surface">calculate</span>
                  <span className="font-label text-label-md">Calculation Lab (10 Tools)</span>
                </div>
                <span className="material-symbols-outlined text-[16px] text-light-on-surface-variant">chevron_right</span>
              </Link>
            </div>
          </div>

          <div className="rounded-lg bg-white border border-light-outline p-gutter-lg shadow-ambient space-y-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">Study Checklist</h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">Sample</span>
            </div>
            <div className="space-y-2.5 divide-y divide-light-outline">
              <div className="pt-1">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-label text-label-md">Limit Test Practical</span>
                  <Chip label="BP111P" tone="cyan" />
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Review Nessler cylinder turbidity comparison criteria.
                </p>
              </div>
              <div className="pt-2.5">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-label text-label-md">Viva Preparation</span>
                  <Chip label="Oral" tone="lavender" />
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Practice 5 questions in Viva Simulator before lab session.
                </p>
              </div>
              <div className="pt-2.5">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-label text-label-md">Record Calculations</span>
                  <Chip label="Lab" tone="green" />
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Verify alligation &amp; isotonicity values in Calculation Lab.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

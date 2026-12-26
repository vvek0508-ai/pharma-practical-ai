import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';

export interface NavItem {
  to: string;
  label: string;
  icon: string;
  end?: boolean;
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: 'school', end: true },
  { to: '/practicals', label: 'Practicals', icon: 'biotech' },
  { to: '/tutor', label: 'AI Tutor', icon: 'smart_toy' },
  { to: '/progress', label: 'My Progress', icon: 'insights' },
  { to: '/viva', label: 'Viva', icon: 'record_voice_over' },
  { to: '/calculations', label: 'Calculations', icon: 'calculate' },
  { to: '/pdf-study', label: 'My PDF', icon: 'upload_file' },
];

export const MOBILE_NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', icon: 'school', end: true },
  { to: '/practicals', label: 'Labs', icon: 'biotech' },
  { to: '/tutor', label: 'AI Tutor', icon: 'smart_toy' },
  { to: '/calculations', label: 'Calc', icon: 'calculate' },
  { to: '/viva', label: 'Viva', icon: 'record_voice_over' },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, updateStudentProfile, resetDemoProgress } = useAppState();
  const location = useLocation();

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  const [nameDraft, setNameDraft] = useState(state.studentName);
  const [semesterDraft, setSemesterDraft] = useState(state.studentSemesterLabel);
  const [collegeDraft, setCollegeDraft] = useState(state.collegeName);

  const openProfileModal = () => {
    setNameDraft(state.studentName);
    setSemesterDraft(state.studentSemesterLabel);
    setCollegeDraft(state.collegeName);
    setShowProfileMenu(false);
    setShowProfileModal(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudentProfile({
      studentName: nameDraft,
      studentSemesterLabel: semesterDraft,
      collegeName: collegeDraft,
    });
    setShowProfileModal(false);
  };

  const isRouteActive = (item: NavItem) => {
    if (item.end) return location.pathname === item.to;
    return location.pathname.startsWith(item.to);
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface font-body flex flex-col">
      {/* Clean Sticky Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-light-outline">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/app-icon.svg"
              alt="Pharma Practical AI"
              className="w-8 h-8 rounded-lg"
            />
            <span className="font-headline text-title-md tracking-tight text-light-on-surface">
              Pharma Practical AI
            </span>
          </Link>

          {/* Center Navigation (Desktop) */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = isRouteActive(item);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change whitespace-nowrap ${
                    active
                      ? 'bg-frame-dark text-on-frame-dark font-semibold'
                      : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-muted'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Editable Student Profile Pill + Dropdown */}
          <div className="relative flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setShowProfileMenu((v) => !v)}
              className="flex items-center gap-2 text-left rounded-full py-1.5 pl-2 pr-3 border border-light-outline bg-white hover:bg-light-surface-muted transition-colors duration-state-change"
              aria-expanded={showProfileMenu}
              aria-label="Open Student Profile Menu"
            >
              <span className="w-6 h-6 rounded-full bg-frame-dark text-on-frame-dark flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[15px]">person</span>
              </span>
              <span className="font-label text-label-sm text-light-on-surface max-w-[110px] sm:max-w-[150px] truncate">
                {state.studentName}
              </span>
              <span className="material-symbols-outlined text-[16px] text-light-on-surface-variant shrink-0">
                expand_more
              </span>
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 top-12 z-40 w-72 rounded-lg bg-white text-light-on-surface border border-light-outline p-gutter-md shadow-lg space-y-3">
                <div className="flex items-start justify-between gap-2 pb-2 border-b border-light-outline">
                  <div className="min-w-0">
                    <div className="font-title text-title-md truncate">{state.studentName}</div>
                    <div className="font-label text-label-sm text-light-on-surface-variant truncate">
                      {state.studentSemesterLabel}
                    </div>
                    <div className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {state.collegeName}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={openProfileModal}
                    className="shrink-0 rounded-full bg-light-surface-muted text-light-on-surface px-2.5 py-1 font-label text-label-sm hover:bg-light-outline"
                  >
                    Edit
                  </button>
                </div>

                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={openProfileModal}
                    className="w-full flex items-center gap-2 rounded-full bg-light-surface-muted hover:bg-light-outline px-gutter-md py-2 font-label text-label-sm text-light-on-surface transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">person_edit</span>
                    <span>Edit Student Profile</span>
                  </button>

                  <Link
                    to="/progress"
                    onClick={() => setShowProfileMenu(false)}
                    className="w-full flex items-center gap-2 rounded-full bg-pastel-green hover:opacity-90 px-gutter-md py-2 font-label text-label-sm text-on-pastel-green transition-opacity"
                  >
                    <span className="material-symbols-outlined text-[16px]">insights</span>
                    <span>View Full Progress Report</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      resetDemoProgress();
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 rounded-full bg-pastel-pink hover:opacity-90 px-gutter-md py-2 font-label text-label-sm text-on-pastel-pink transition-opacity"
                  >
                    <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                    <span>Reset Local Progress</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-12">
        {children}
      </main>

      {/* Clean Mobile Bottom Navigation Bar (5 non-truncating tabs) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-sm border-t border-light-outline px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        {MOBILE_NAV_ITEMS.map((item) => {
          const active = isRouteActive(item);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={`flex flex-col items-center justify-center py-1 rounded-md transition-colors ${
                active
                  ? 'text-light-on-surface font-semibold bg-light-surface-muted'
                  : 'text-light-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[19px]">{item.icon}</span>
              <span className="font-label text-[11px] leading-tight whitespace-nowrap">
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </nav>

      {/* Editable Student Profile Modal */}
      {showProfileModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-modal-title"
          className="fixed inset-0 z-50 bg-frame-dark/40 backdrop-blur-[1px] flex items-center justify-center p-gutter-lg"
        >
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-md rounded-lg bg-white border border-light-outline p-gutter-xl shadow-xl space-y-gutter-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-full bg-light-surface-muted text-light-on-surface flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">person_edit</span>
                </span>
                <div>
                  <h2 id="profile-modal-title" className="font-headline text-headline-md">
                    Student Profile
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Saved locally in your browser
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="w-8 h-8 rounded-full bg-light-surface-muted flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="space-y-gutter-sm">
              <div>
                <label htmlFor="student-name-input" className="block font-label text-label-sm mb-1">
                  Full Name
                </label>
                <input
                  id="student-name-input"
                  type="text"
                  required
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-md border border-light-outline bg-light-surface px-gutter-md py-2 font-body text-body-md focus:border-light-primary focus:ring-0"
                />
              </div>

              <div>
                <label htmlFor="student-sem-input" className="block font-label text-label-sm mb-1">
                  Course / Semester
                </label>
                <input
                  id="student-sem-input"
                  type="text"
                  required
                  value={semesterDraft}
                  onChange={(e) => setSemesterDraft(e.target.value)}
                  placeholder="e.g., B.Pharm Sem II"
                  className="w-full rounded-md border border-light-outline bg-light-surface px-gutter-md py-2 font-body text-body-md focus:border-light-primary focus:ring-0"
                />
              </div>

              <div>
                <label htmlFor="student-college-input" className="block font-label text-label-sm mb-1">
                  College Name
                </label>
                <input
                  id="student-college-input"
                  type="text"
                  required
                  value={collegeDraft}
                  onChange={(e) => setCollegeDraft(e.target.value)}
                  placeholder="e.g., Government College of Pharmacy"
                  className="w-full rounded-md border border-light-outline bg-light-surface px-gutter-md py-2 font-body text-body-md focus:border-light-primary focus:ring-0"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="rounded-full bg-light-surface-muted px-gutter-md py-2 font-label text-label-sm hover:bg-light-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-frame-dark text-on-frame-dark px-gutter-lg py-2 font-label text-label-sm hover:bg-frame-control"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

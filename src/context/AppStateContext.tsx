import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  CalculationHistoryItem,
  ExperimentStatus,
  TutorSession,
  VivaSessionRecord,
} from '../types/pharma';

const STORAGE_KEY = 'pharma_practical_ai_state_v1';

export interface StudentProfileUpdate {
  studentName: string;
  studentSemesterLabel: string;
  collegeName: string;
}

export interface PersistedAppState {
  activeSemester: number;
  experimentStatuses: Record<string, ExperimentStatus>;
  completedSteps: Record<string, number[]>;
  checkedReagents: Record<string, string[]>;
  bookmarkedExperimentIds: string[];
  experimentNotes: Record<string, string>;
  tutorSessions: TutorSession[];
  vivaHistory: VivaSessionRecord[];
  calculationHistory: CalculationHistoryItem[];
  studentName: string;
  studentSemesterLabel: string;
  collegeName: string;
}

const DEFAULT_EXPERIMENT_STATUSES: Record<string, ExperimentStatus> = {
  'BP107P-1': 'completed',
  'BP107P-4': 'completed',
  'BP107P-5': 'completed',
  'BP107P-6': 'completed',
  'BP111P-1': 'completed',
  'BP111P-2': 'completed',
  'BP208P-1': 'in_progress',
  'BP208P-5': 'in_progress',
  'BP208P-11': 'in_progress',
};

const SEED_TUTOR_SESSIONS: TutorSession[] = [
  {
    id: 'session-chloride',
    title: 'IP Limit Test for Chloride',
    subject: 'Pharmaceutical Chemistry',
    semester: 1,
    updatedAt: 'Today • 10:15 AM',
    messages: [
      {
        id: 'm-1',
        role: 'student',
        text: 'Why do we add dilute nitric acid in the Limit Test for Chloride, and how is it judged?',
        timestamp: '10:15 AM',
      },
      {
        id: 'm-2',
        role: 'tutor',
        timestamp: '10:15 AM',
        structured: {
          id: 'seed-resp-1',
          topic: 'IP Limit Test for Chloride (BP111P)',
          subject: 'Pharmaceutical Chemistry',
          semester: 1,
          sourceNote: 'Mapped to BP111P • Indian Pharmacopoeia Vol. I',
          simpleExplanation:
            'Chloride ions react with silver nitrate to form cloudy white silver chloride (AgCl). We compare the cloudiness of the Test cylinder against a 25 ppm Standard cylinder—if the Test is less cloudy, the sample passes.',
          detailedExplanation:
            'Dilute nitric acid (10 mL) makes the medium acidic, preventing silver nitrate from precipitating interfering carbonate, phosphate, or oxalate radicals while ensuring AgCl precipitates quantitatively. Both matched 50 mL Nessler cylinders stand protected from light for 5 minutes before vertical/lateral inspection against a black background.',
          importantPoints: [
            'Use chloride-free distilled water and matched 50 mL Nessler cylinders.',
            'Protect cylinders from direct sunlight so AgCl does not darken.',
            'Standard: 1.0 mL of 0.05845% w/v NaCl solution (25 ppm Cl⁻).',
          ],
          practicalApplications: [
            'Quality control purity verification for Sodium Bicarbonate and Magnesium Sulphate IP.',
            'Raw-material acceptance testing in pharmaceutical QC laboratories.',
          ],
          examplesAndRevision: [
            'Reaction: Cl⁻ + AgNO₃ → AgCl↓ (white opalescence) + NO₃⁻.',
            'Pass criterion: Test opalescence < Standard opalescence.',
          ],
          followUpQuestions: [
            'How does the modified limit test work for potassium permanganate?',
            'Why is barium sulphate reagent supplemented with alcohol?',
          ],
          createdAt: new Date().toISOString(),
        },
      },
    ],
  },
  {
    id: 'session-alligation',
    title: 'Alligation & Stock Dilutions',
    subject: 'Pharmaceutics',
    semester: 1,
    updatedAt: 'Yesterday',
    messages: [
      {
        id: 'm-3',
        role: 'student',
        text: 'How do I calculate parts in Alligation Alternate for 95% and 20% alcohol?',
        timestamp: 'Yesterday',
      },
    ],
  },
  {
    id: 'session-spirometry',
    title: 'Spirometry & Vital Capacity',
    subject: 'Human Anatomy and Physiology',
    semester: 2,
    updatedAt: '2 days ago',
    messages: [],
  },
];

const SEED_VIVA_HISTORY: VivaSessionRecord[] = [
  {
    id: 'viva-rec-1',
    date: 'Sample Session • 14 Dec',
    semester: 1,
    subject: 'Pharmaceutical Chemistry',
    difficulty: 'Beginner',
    totalQuestions: 3,
    averageScore: 8.3,
    evaluations: [
      {
        questionId: 'viva-1',
        question: 'Why is dilute nitric acid added in the IP Limit Test for Chloride?',
        studentAnswer: 'It keeps the medium acidic so carbonate and phosphate do not precipitate.',
        expectedAnswer:
          'Dilute nitric acid creates an acidic medium that makes silver chloride insoluble and prevents precipitation of interfering acid radicals.',
        scoreOutOf10: 8,
        positiveFeedback: 'Good recall of acidic medium and carbonate/phosphate interference.',
        missingPoints: ['Explicitly mention silver chloride insolubility.'],
        improvementTips: ['Include the word "interfering acid radicals" for full marks.'],
        topic: 'Limit Test for Chloride',
      },
    ],
  },
];

const SEED_CALC_HISTORY: CalculationHistoryItem[] = [
  {
    id: 'calc-1',
    category: 'dilution',
    categoryLabel: 'Dilution & Concentration',
    problemSummary: 'Prepare 500 mL of 2% w/v from 10% w/v stock',
    resultValue: '100.00 mL',
    timestamp: 'Sample • 10:05 AM',
  },
  {
    id: 'calc-2',
    category: 'isotonicity',
    categoryLabel: 'Isotonicity Calculations',
    problemSummary: '100 mL of 1% w/v Pilocarpine HCl (E = 0.24)',
    resultValue: '0.6600 g NaCl',
    timestamp: 'Sample • Yesterday',
  },
];

const DEFAULT_STATE: PersistedAppState = {
  activeSemester: 1,
  experimentStatuses: DEFAULT_EXPERIMENT_STATUSES,
  completedSteps: {},
  checkedReagents: {},
  bookmarkedExperimentIds: ['BP111P-1', 'BP208P-11'],
  experimentNotes: {
    'BP111P-1': 'Remember to rinse Nessler cylinders with chloride-free water before adding AgNO3.',
  },
  tutorSessions: SEED_TUTOR_SESSIONS,
  vivaHistory: SEED_VIVA_HISTORY,
  calculationHistory: SEED_CALC_HISTORY,
  studentName: 'B.Pharm Student',
  studentSemesterLabel: 'B.Pharm Sem I–VIII',
  collegeName: 'College of Pharmacy',
};

function loadState(): PersistedAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    const migratedName =
      parsed.studentName === 'Aarav Sharma' ? DEFAULT_STATE.studentName : parsed.studentName;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      studentName: migratedName || DEFAULT_STATE.studentName,
      completedSteps: parsed.completedSteps ?? {},
      checkedReagents: parsed.checkedReagents ?? {},
      experimentStatuses: {
        ...DEFAULT_EXPERIMENT_STATUSES,
        ...(parsed.experimentStatuses ?? {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface AppStateContextValue {
  state: PersistedAppState;
  setActiveSemester: (sem: number) => void;
  setExperimentStatus: (id: string, status: ExperimentStatus) => void;
  toggleExperimentStep: (id: string, stepIndex: number) => void;
  toggleExperimentReagent: (id: string, reagent: string) => void;
  toggleBookmark: (id: string) => void;
  saveExperimentNote: (id: string, note: string) => void;
  addTutorSession: (session: TutorSession) => void;
  updateTutorSession: (session: TutorSession) => void;
  addVivaSession: (record: VivaSessionRecord) => void;
  addCalculationHistory: (item: CalculationHistoryItem) => void;
  updateStudentProfile: (profile: StudentProfileUpdate) => void;
  resetDemoProgress: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedAppState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [state]);

  const value = useMemo<AppStateContextValue>(
    () => ({
      state,
      setActiveSemester: (sem) => setState((prev) => ({ ...prev, activeSemester: sem })),
      setExperimentStatus: (id, status) =>
        setState((prev) => ({
          ...prev,
          experimentStatuses: { ...prev.experimentStatuses, [id]: status },
        })),
      toggleExperimentStep: (id, stepIndex) =>
        setState((prev) => {
          const current = prev.completedSteps[id] ?? [];
          const exists = current.includes(stepIndex);
          const nextSteps = exists
            ? current.filter((i) => i !== stepIndex)
            : [...current, stepIndex];
          const curStatus = prev.experimentStatuses[id] ?? 'not_started';
          const nextStatus: ExperimentStatus =
            !exists && curStatus === 'not_started' ? 'in_progress' : curStatus;
          return {
            ...prev,
            completedSteps: { ...prev.completedSteps, [id]: nextSteps },
            experimentStatuses: { ...prev.experimentStatuses, [id]: nextStatus },
          };
        }),
      toggleExperimentReagent: (id, reagent) =>
        setState((prev) => {
          const current = prev.checkedReagents[id] ?? [];
          const exists = current.includes(reagent);
          const nextReagents = exists
            ? current.filter((r) => r !== reagent)
            : [...current, reagent];
          const curStatus = prev.experimentStatuses[id] ?? 'not_started';
          const nextStatus: ExperimentStatus =
            !exists && curStatus === 'not_started' ? 'in_progress' : curStatus;
          return {
            ...prev,
            checkedReagents: { ...prev.checkedReagents, [id]: nextReagents },
            experimentStatuses: { ...prev.experimentStatuses, [id]: nextStatus },
          };
        }),
      toggleBookmark: (id) =>
        setState((prev) => {
          const exists = prev.bookmarkedExperimentIds.includes(id);
          return {
            ...prev,
            bookmarkedExperimentIds: exists
              ? prev.bookmarkedExperimentIds.filter((x) => x !== id)
              : [id, ...prev.bookmarkedExperimentIds],
          };
        }),
      saveExperimentNote: (id, note) =>
        setState((prev) => ({
          ...prev,
          experimentNotes: { ...prev.experimentNotes, [id]: note },
        })),
      addTutorSession: (session) =>
        setState((prev) => ({
          ...prev,
          tutorSessions: [session, ...prev.tutorSessions],
        })),
      updateTutorSession: (session) =>
        setState((prev) => ({
          ...prev,
          tutorSessions: prev.tutorSessions.map((s) => (s.id === session.id ? session : s)),
        })),
      addVivaSession: (record) =>
        setState((prev) => ({
          ...prev,
          vivaHistory: [record, ...prev.vivaHistory].slice(0, 20),
        })),
      addCalculationHistory: (item) =>
        setState((prev) => ({
          ...prev,
          calculationHistory: [item, ...prev.calculationHistory].slice(0, 25),
        })),
      updateStudentProfile: (profile) =>
        setState((prev) => ({
          ...prev,
          studentName: profile.studentName.trim() || prev.studentName,
          studentSemesterLabel: profile.studentSemesterLabel.trim() || prev.studentSemesterLabel,
          collegeName: profile.collegeName.trim() || prev.collegeName,
        })),
      resetDemoProgress: () =>
        setState((prev) => ({
          ...DEFAULT_STATE,
          studentName: prev.studentName,
          studentSemesterLabel: prev.studentSemesterLabel,
          collegeName: prev.collegeName,
        })),
    }),
    [state],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
};

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}

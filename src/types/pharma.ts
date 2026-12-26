export type SubjectSlug =
  | 'human-anatomy'
  | 'pharmaceutical-chemistry'
  | 'microbiology'
  | 'pharmaceutics'
  | 'pharmacognosy'
  | 'pharmacology'
  | 'pharmaceutical-analysis'
  | 'medicinal-chemistry';

export type ExperimentStatus = 'not_started' | 'in_progress' | 'completed';

export interface Course {
  semester: number;
  code: string;
  title: string;
  type: string;
  hoursPerWeek: string;
  credits: string;
  syllabusTable: string;
  subjectSlug: SubjectSlug;
}

export interface ElectiveFamily {
  semester: number;
  familyCode: string;
  options: string[];
  note: string;
}

export interface CourseCoverage {
  semester: number;
  code: string;
  courseName: string;
  extractionStatus: 'Extracted' | 'Partial' | 'Pending';
  coverageNote: string;
  printedPage: string;
}

export interface PilotAuditEntry {
  subject: string;
  filename: string;
  pages: number;
  extractedCharacters: number;
  extractionStatus: string;
  nextProcessing: string;
  notes: string;
}

export interface ExperimentDetailSections {
  overview: string;
  aim: string;
  principle: string;
  apparatus: string[];
  reagents: string[];
  procedure: string[];
  observations: string[];
  result: string;
  precautions: string[];
  references: string[];
  durationMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  sourceBadge: string;
}

export interface Experiment {
  id: string;
  semester: number;
  courseCode: string;
  practicalSubject: string;
  subjectSlug: SubjectSlug;
  syllabusItemNo: number;
  title: string;
  printedSyllabusPage: string;
  extractionNote: string;
  hasPilotDetails: boolean;
  details?: ExperimentDetailSections;
}

export interface SubjectInfo {
  slug: SubjectSlug;
  name: string;
  shortName: string;
  pastelBg: string;
  pastelText: string;
  icon: string;
  pdfCount: number;
}

export interface TutorStructuredResponse {
  id: string;
  topic: string;
  subject: string;
  semester: number;
  sourceNote: string;
  simpleExplanation: string;
  detailedExplanation: string;
  importantPoints: string[];
  practicalApplications: string[];
  examplesAndRevision: string[];
  followUpQuestions: string[];
  createdAt: string;
}

export interface TutorMessage {
  id: string;
  role: 'student' | 'tutor';
  text?: string;
  structured?: TutorStructuredResponse;
  timestamp: string;
}

export interface TutorSession {
  id: string;
  title: string;
  subject: string;
  semester: number;
  updatedAt: string;
  messages: TutorMessage[];
}

export type VivaDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface VivaQuestion {
  id: string;
  semester: number;
  subject: string;
  topic: string;
  difficulty: VivaDifficulty;
  question: string;
  expectedAnswer: string;
  keyKeywords: string[];
  examinerHint: string;
}

export interface VivaEvaluation {
  questionId: string;
  question: string;
  studentAnswer: string;
  expectedAnswer: string;
  scoreOutOf10: number;
  positiveFeedback: string;
  missingPoints: string[];
  improvementTips: string[];
  topic: string;
}

export interface VivaSessionRecord {
  id: string;
  date: string;
  semester: number;
  subject: string;
  difficulty: VivaDifficulty;
  totalQuestions: number;
  evaluations: VivaEvaluation[];
  averageScore: number;
}

export type CalculationCategoryId =
  | 'percentage'
  | 'dilution'
  | 'alligation'
  | 'dose'
  | 'isotonicity'
  | 'displacement'
  | 'molarity'
  | 'molecular-weight'
  | 'pharmacokinetics'
  | 'analysis';

export interface CalculationResult {
  category: CalculationCategoryId;
  summaryTitle: string;
  primaryValue: string;
  formulaUsed: string;
  steps: string[];
  notes: string[];
}

export interface CalculationHistoryItem {
  id: string;
  category: CalculationCategoryId;
  categoryLabel: string;
  problemSummary: string;
  resultValue: string;
  timestamp: string;
}

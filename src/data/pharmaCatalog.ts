import practicalsJson from './practicals.json';
import subjectsJson from './subjects.json';
import { PILOT_EXPERIMENT_DETAILS } from './pilotDetails';
import type {
  Course,
  CourseCoverage,
  ElectiveFamily,
  Experiment,
  PilotAuditEntry,
  SubjectInfo,
  SubjectSlug,
  VivaDifficulty,
  VivaQuestion,
} from '../types/pharma';

interface RawSubjectDef {
  slug: string;
  name: string;
  shortName: string;
  icon: string;
  pdfCount: number;
}

interface RawPracticalViva {
  id: string;
  difficulty: string;
  question: string;
  expectedAnswer: string;
  keyKeywords: string[];
  examinerHint: string;
}

interface RawPractical {
  id: string;
  code: string;
  semester: number;
  subject: string;
  title: string;
  status: string;
  aim: string;
  steps: string[];
  viva: RawPracticalViva[];
}

const TONE_PALETTE: Array<{ bg: string; text: string }> = [
  { bg: 'bg-pastel-cyan', text: 'text-on-pastel-cyan' },
  { bg: 'bg-pastel-lavender', text: 'text-on-pastel-lavender' },
  { bg: 'bg-pastel-green', text: 'text-on-pastel-green' },
  { bg: 'bg-pastel-yellow', text: 'text-on-pastel-yellow' },
  { bg: 'bg-pastel-pink', text: 'text-on-pastel-pink' },
];

export const SUBJECTS: SubjectInfo[] = (subjectsJson.subjects as RawSubjectDef[]).map((s, idx) => ({
  slug: s.slug as SubjectSlug,
  name: s.name,
  shortName: s.shortName,
  pastelBg: TONE_PALETTE[idx % TONE_PALETTE.length].bg,
  pastelText: TONE_PALETTE[idx % TONE_PALETTE.length].text,
  icon: s.icon,
  pdfCount: s.pdfCount,
}));

const SUBJECT_SLUG_BY_NAME = new Map<string, SubjectSlug>(
  SUBJECTS.map((s) => [s.name.toLowerCase(), s.slug]),
);

export function getSubjectSlugByName(subjectName: string): SubjectSlug {
  return SUBJECT_SLUG_BY_NAME.get(subjectName.toLowerCase()) ?? 'pharmaceutics';
}

export const COURSES: Course[] = subjectsJson.courses.map((c) => ({
  semester: Number(c.semester),
  code: c.code,
  title: c.title,
  type: c.type,
  hoursPerWeek: c.hoursPerWeek,
  credits: c.credits,
  syllabusTable: c.syllabusTable,
  subjectSlug: getSubjectSlugByName(c.subject),
}));

export const ELECTIVES: ElectiveFamily[] = subjectsJson.electives;

export const COURSE_COVERAGE: CourseCoverage[] = subjectsJson.courseCoverage.map((c) => ({
  semester: Number(c.semester),
  code: c.code,
  courseName: c.courseName,
  extractionStatus: c.extractionStatus as CourseCoverage['extractionStatus'],
  coverageNote: c.coverageNote,
  printedPage: c.printedPage,
}));

export const PILOT_AUDIT: PilotAuditEntry[] = subjectsJson.pilotAudit;

const COURSE_BY_CODE = new Map(COURSES.map((c) => [`${c.semester}-${c.code}`, c]));
const COVERAGE_BY_CODE = new Map(COURSE_COVERAGE.map((c) => [`${c.semester}-${c.code}`, c]));

export const EXPERIMENTS: Experiment[] = (practicalsJson as RawPractical[]).map((p) => {
  const course = COURSE_BY_CODE.get(`${p.semester}-${p.code}`);
  const cov = COVERAGE_BY_CODE.get(`${p.semester}-${p.code}`);
  const pilot = PILOT_EXPERIMENT_DETAILS[p.id];
  const itemNo = Number(p.id.split('-').pop() ?? 1);
  return {
    id: p.id,
    semester: Number(p.semester),
    courseCode: p.code,
    practicalSubject: course?.title ?? p.subject,
    subjectSlug: getSubjectSlugByName(p.subject),
    syllabusItemNo: itemNo,
    title: p.title,
    printedSyllabusPage: cov?.printedPage?.replace(/^p\./i, '') ?? '—',
    extractionNote: cov?.coverageNote ?? 'NEP-2020 syllabus practical',
    hasPilotDetails: Boolean(pilot && p.steps.length > 0),
    details: pilot
      ? {
          ...pilot,
          aim: p.aim,
          procedure: p.steps.length > 0 ? p.steps : pilot.procedure,
        }
      : undefined,
  };
});

export const VIVA_FROM_JSON: VivaQuestion[] = [
  ...(practicalsJson as RawPractical[]).flatMap((p) =>
    p.viva.map((v) => ({
      id: v.id,
      semester: Number(p.semester),
      subject: p.subject,
      topic: `${p.title.slice(0, 42)} (${p.code})`,
      difficulty: v.difficulty as VivaDifficulty,
      question: v.question,
      expectedAnswer: v.expectedAnswer,
      keyKeywords: v.keyKeywords,
      examinerHint: v.examinerHint,
    })),
  ),
  ...subjectsJson.extraViva.map((v) => ({
    id: v.id,
    semester: Number(v.semester),
    subject: v.subject,
    topic: v.topic,
    difficulty: v.difficulty as VivaDifficulty,
    question: v.question,
    expectedAnswer: v.expectedAnswer,
    keyKeywords: v.keyKeywords,
    examinerHint: v.examinerHint,
  })),
];

export function getExperimentById(id: string): Experiment | undefined {
  return EXPERIMENTS.find((e) => e.id.toLowerCase() === id.toLowerCase());
}

export function getSubjectBySlug(slug: SubjectSlug): SubjectInfo {
  return SUBJECTS.find((s) => s.slug === slug) ?? SUBJECTS[0];
}

export const SEMESTER_SUMMARIES = [1, 2, 3, 4, 5, 6, 7, 8].map((sem) => {
  const courses = COURSES.filter((c) => c.semester === sem);
  const experiments = EXPERIMENTS.filter((e) => e.semester === sem);
  const pilotCount = experiments.filter((e) => e.hasPilotDetails).length;
  return {
    semester: sem,
    courses,
    experimentCount: experiments.length,
    pilotCount,
    hasSyllabusExperiments: experiments.length > 0,
  };
});

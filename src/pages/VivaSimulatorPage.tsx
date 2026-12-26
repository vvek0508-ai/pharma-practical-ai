import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Chip } from '../components/ui/Primitives';
import { useAppState } from '../context/AppStateContext';
import { SUBJECTS } from '../data/pharmaCatalog';
import { VIVA_QUESTION_BANK } from '../data/vivaBank';
import { getActiveAiProvider } from '../services/ai/aiService';
import type { VivaDifficulty, VivaEvaluation, VivaQuestion } from '../types/pharma';

export const VivaSimulatorPage: React.FC = () => {
  const { state, addVivaSession } = useAppState();
  const [searchParams] = useSearchParams();

  const [semesterFilter, setSemesterFilter] = useState<number | 'all'>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>(searchParams.get('subject') ?? 'all');
  const [difficulty, setDifficulty] = useState<VivaDifficulty>('Beginner');
  const [questionCount, setQuestionCount] = useState<number>(5);

  const [sessionQueue, setSessionQueue] = useState<VivaQuestion[]>(() =>
    VIVA_QUESTION_BANK.slice(0, 5),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerText, setAnswerText] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [currentEvaluation, setCurrentEvaluation] = useState<VivaEvaluation | null>(null);
  const [sessionEvaluations, setSessionEvaluations] = useState<VivaEvaluation[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<string>('');

  const currentQuestion = sessionQueue[currentIndex];

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [currentIndex]);

  const formattedTime = useMemo(() => {
    const mins = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
    const secs = String(elapsedSeconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }, [elapsedSeconds]);

  const startNewSession = () => {
    const pool = VIVA_QUESTION_BANK.filter((q) => {
      if (semesterFilter !== 'all' && Number(q.semester) !== Number(semesterFilter)) return false;
      if (subjectFilter !== 'all' && q.subject !== subjectFilter) return false;
      return true;
    });
    const diffPreferred = pool.filter((q) => q.difficulty === difficulty);
    const ordered = [...diffPreferred, ...pool.filter((q) => q.difficulty !== difficulty)];
    setSessionQueue(ordered.slice(0, Math.min(questionCount, ordered.length)));
    setCurrentIndex(0);
    setAnswerText('');
    setShowHint(false);
    setCurrentEvaluation(null);
    setSessionEvaluations([]);
    setElapsedSeconds(0);
  };

  const handleSubmitAnswer = async () => {
    if (!currentQuestion || isEvaluating) return;
    setIsEvaluating(true);
    const provider = getActiveAiProvider();
    const evalResult = await provider.evaluateVivaAnswer(currentQuestion, answerText);
    setCurrentEvaluation(evalResult);
    setSessionEvaluations((prev) => {
      const withoutDup = prev.filter((e) => e.questionId !== evalResult.questionId);
      return [...withoutDup, evalResult];
    });
    setIsEvaluating(false);
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < sessionQueue.length) {
      setCurrentIndex((i) => i + 1);
      setAnswerText('');
      setShowHint(false);
      setCurrentEvaluation(null);
      setElapsedSeconds(0);
    } else {
      handleEndSession();
    }
  };

  const handleEndSession = () => {
    if (sessionEvaluations.length === 0) return;
    const avg =
      sessionEvaluations.reduce((sum, e) => sum + e.scoreOutOf10, 0) / sessionEvaluations.length;
    addVivaSession({
      id: `viva-${Date.now()}`,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
      semester: semesterFilter === 'all' ? 1 : semesterFilter,
      subject: subjectFilter === 'all' ? 'Mixed B.Pharm' : subjectFilter,
      difficulty,
      totalQuestions: sessionEvaluations.length,
      evaluations: sessionEvaluations,
      averageScore: Number(avg.toFixed(1)),
    });
    setVoiceStatus('Session saved to My Progress!');
  };

  const handleVoiceToggle = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceStatus('Voice dictation is unavailable in this browser; please type your viva response.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    setIsListening(true);
    setVoiceStatus('Listening for spoken answer...');
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      setAnswerText((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onerror = () => {
      setVoiceStatus('Microphone permission denied or unavailable.');
      setIsListening(false);
    };
    rec.onend = () => {
      setIsListening(false);
      setVoiceStatus('');
    };
    rec.start();
  };

  const liveAvg =
    sessionEvaluations.length > 0
      ? (sessionEvaluations.reduce((s, e) => s + e.scoreOutOf10, 0) / sessionEvaluations.length).toFixed(1)
      : '—';

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-display-lg text-light-on-surface">Viva Simulator</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Oral examination practice with AI Examiner rubric evaluation & topic-wise scoring
          </p>
        </div>
        <Chip
          label={
            sessionQueue.length > 0
              ? `Question ${currentIndex + 1} of ${sessionQueue.length}`
              : '0 matching questions'
          }
          tone="lavender"
        />
      </div>

      {/* Three-Column Viva Grid */}
      <div className="grid grid-cols-12 gap-gutter-xl items-start">
        {/* 1. VIVA SETUP (3 cols) */}
        <section aria-labelledby="viva-setup-heading" className="col-span-12 lg:col-span-3 rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 id="viva-setup-heading" className="font-headline text-headline-md text-light-on-surface">
            1. Viva Setup
          </h2>

          <div className="space-y-1">
            <label className="font-label text-label-sm text-light-on-surface-variant">Semester</label>
            <select
              aria-label="Select semester"
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="w-full rounded-full border border-light-outline bg-light-surface px-gutter-md py-1.5 font-label text-label-sm focus:border-light-primary focus:ring-0"
            >
              <option value="all">All Semesters</option>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>Semester {n}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="font-label text-label-sm text-light-on-surface-variant">Subject</label>
            <select
              aria-label="Select subject"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full rounded-full border border-light-outline bg-light-surface px-gutter-md py-1.5 font-label text-label-sm focus:border-light-primary focus:ring-0"
            >
              <option value="all">All Subjects</option>
              {SUBJECTS.map((s) => (
                <option key={s.slug} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">Difficulty</span>
            <div className="grid grid-cols-3 gap-1">
              {(['Beginner', 'Intermediate', 'Advanced'] as VivaDifficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={difficulty === d}
                  onClick={() => setDifficulty(d)}
                  className={`rounded-full py-1.5 font-label text-[11px] transition-colors ${
                    difficulty === d
                      ? 'bg-pastel-lavender text-on-pastel-lavender font-semibold'
                      : 'bg-light-surface-muted text-light-on-surface-muted'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">Questions</span>
            <div className="grid grid-cols-4 gap-1">
              {[3, 5, 10, 14].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  aria-pressed={questionCount === cnt}
                  onClick={() => setQuestionCount(cnt)}
                  className={`rounded-full py-1 font-mono text-mono-sm ${
                    questionCount === cnt
                      ? 'bg-frame-dark text-on-frame-dark'
                      : 'bg-light-surface-muted text-light-on-surface-muted'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={startNewSession}
            className="w-full rounded-full bg-frame-dark text-on-frame-dark py-2 font-label text-label-md shadow-sm hover:bg-frame-control"
          >
            Start / Restart Viva
          </button>
        </section>

        {/* 2. EXAMINATION INTERFACE + EVALUATION (6 cols) */}
        <div className="col-span-12 lg:col-span-6 flex flex-col gap-gutter-md">
          {!currentQuestion && (
            <section className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl text-center space-y-2">
              <h2 className="font-headline text-headline-md">No Viva Questions for This Filter</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No seeded viva questions match the exact selected Semester and Subject yet. Reset filters or ask AI Tutor for custom viva questions.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSemesterFilter('all');
                  setSubjectFilter('all');
                  setSessionQueue(VIVA_QUESTION_BANK.slice(0, questionCount));
                }}
                className="rounded-full bg-frame-dark text-on-frame-dark px-gutter-lg py-2 font-label text-label-sm"
              >
                Show All Viva Questions
              </button>
            </section>
          )}
          {currentQuestion && (
            <section aria-labelledby="viva-exam-heading" className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl shadow-ambient flex flex-col gap-gutter-md">
              <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-9 h-9 rounded-full bg-pastel-cyan text-on-pastel-cyan flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">record_voice_over</span>
                  </span>
                  <div>
                    <h2 id="viva-exam-heading" className="font-title text-title-md text-light-on-surface">
                      AI Examiner
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {currentQuestion.topic} • {currentQuestion.difficulty}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-light-surface-muted px-3 py-1 font-mono text-mono-sm">
                  {formattedTime}
                </span>
              </header>

              <div className="rounded-md bg-light-surface p-gutter-lg border border-light-outline">
                <p className="font-headline text-headline-md text-light-on-surface">
                  “{currentQuestion.question}”
                </p>
              </div>

              {showHint && (
                <div className="rounded-md bg-pastel-yellow/60 text-on-pastel-yellow p-gutter-md font-body text-body-sm">
                  <strong>Examiner Hint:</strong> {currentQuestion.examinerHint}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="viva-answer-input" className="font-label text-label-sm text-light-on-surface-variant">
                  Your Answer
                </label>
                <textarea
                  id="viva-answer-input"
                  rows={3}
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Type your viva response here, or use the voice button..."
                  className="w-full rounded-md border border-light-outline bg-light-surface p-gutter-md font-body text-body-md focus:border-light-primary focus:ring-0"
                />
                {voiceStatus && (
                  <p className="font-body text-body-sm text-light-on-surface-variant">{voiceStatus}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleVoiceToggle}
                    className="inline-flex items-center gap-1.5 rounded-full bg-pastel-lavender text-on-pastel-lavender px-gutter-md py-1.5 font-label text-label-md"
                  >
                    <span className="material-symbols-outlined text-[16px]">mic</span>
                    <span>{isListening ? 'Listening...' : 'Voice Answer'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="rounded-full bg-light-surface-muted text-light-on-surface px-gutter-md py-1.5 font-label text-label-sm hover:bg-light-outline"
                  >
                    {showHint ? 'Hide Hint' : 'Hint'}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="rounded-full bg-light-surface-muted text-light-on-surface px-gutter-md py-1.5 font-label text-label-md hover:bg-light-outline"
                  >
                    Skip
                  </button>
                  <button
                    type="button"
                    disabled={isEvaluating}
                    onClick={handleSubmitAnswer}
                    className="rounded-full bg-frame-dark text-on-frame-dark px-gutter-lg py-1.5 font-label text-label-md hover:bg-frame-control disabled:opacity-50"
                  >
                    {isEvaluating ? 'Scoring...' : 'Submit Answer'}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Evaluation Feedback */}
          {currentEvaluation && (
            <section aria-labelledby="viva-evaluation-heading" className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
              <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <h2 id="viva-evaluation-heading" className="font-headline text-headline-md text-light-on-surface">
                  Evaluation Feedback
                </h2>
                <Chip
                  label={`Score: ${currentEvaluation.scoreOutOf10} / 10`}
                  tone={currentEvaluation.scoreOutOf10 >= 7 ? 'green' : 'yellow'}
                />
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
                <div className="rounded-md bg-pastel-cyan/55 text-on-pastel-cyan p-gutter-md">
                  <h3 className="font-label text-label-md mb-1">Expected Answer</h3>
                  <p className="font-body text-body-sm">{currentEvaluation.expectedAnswer}</p>
                </div>
                <div className="rounded-md bg-pastel-green/55 text-on-pastel-green p-gutter-md">
                  <h3 className="font-label text-label-md mb-1">Strengths</h3>
                  <p className="font-body text-body-sm">{currentEvaluation.positiveFeedback}</p>
                </div>
              </div>

              <div className="rounded-md bg-pastel-yellow/55 text-on-pastel-yellow p-gutter-md space-y-1">
                <h3 className="font-label text-label-md">Missing Points & Improvement Tips</h3>
                <ul className="list-disc pl-4 font-body text-body-sm space-y-0.5">
                  {currentEvaluation.missingPoints.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                  {currentEvaluation.improvementTips.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>

              <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentEvaluation(null)}
                    className="rounded-full bg-light-surface-muted text-light-on-surface px-gutter-md py-1.5 font-label text-label-sm hover:bg-light-outline"
                  >
                    Retry Question
                  </button>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="rounded-full bg-frame-dark text-on-frame-dark px-gutter-md py-1.5 font-label text-label-sm"
                  >
                    {currentIndex + 1 < sessionQueue.length ? 'Next Question' : 'Finish & Save'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleEndSession}
                  className="rounded-full bg-pastel-pink text-on-pastel-pink px-gutter-md py-1.5 font-label text-label-sm"
                >
                  Save Session
                </button>
              </footer>
            </section>
          )}
        </div>

        {/* 3. PERFORMANCE PANEL (3 cols) */}
        <aside className="col-span-12 lg:col-span-3 rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md">3. Performance</h2>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="rounded-md bg-pastel-cyan text-on-pastel-cyan p-gutter-md text-center">
              <div className="font-stat text-stat-lg">{liveAvg}</div>
              <div className="font-label text-label-sm">Live Avg /10</div>
            </div>
            <div className="rounded-md bg-pastel-green text-on-pastel-green p-gutter-md text-center">
              <div className="font-stat text-stat-lg">{sessionEvaluations.length}</div>
              <div className="font-label text-label-sm">Answered</div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-label text-label-md text-light-on-surface-variant">
              Topic-wise Performance
            </h3>
            {sessionEvaluations.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Submit an answer to see rubric breakdown here.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {sessionEvaluations.map((ev) => (
                  <li
                    key={ev.questionId}
                    className="rounded-md bg-light-surface border border-light-outline p-gutter-sm flex items-center justify-between gap-2"
                  >
                    <span className="font-body text-body-sm truncate">{ev.topic}</span>
                    <span className="font-mono text-mono-sm font-semibold">{ev.scoreOutOf10}/10</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-gutter-sm border-t border-light-outline space-y-1.5">
            <h3 className="font-label text-label-md text-light-on-surface-variant">
              Saved Sessions ({state.vivaHistory.length})
            </h3>
            {state.vivaHistory.slice(0, 3).map((rec) => (
              <div key={rec.id} className="rounded-md bg-light-surface p-2 font-body text-body-sm flex justify-between">
                <span className="truncate">{rec.subject}</span>
                <span className="font-mono">{rec.averageScore}/10</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};

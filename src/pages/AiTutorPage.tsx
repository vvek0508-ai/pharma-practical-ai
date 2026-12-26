import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Chip } from '../components/ui/Primitives';
import { useAppState } from '../context/AppStateContext';
import { SUBJECTS } from '../data/pharmaCatalog';
import { getActiveAiProvider } from '../services/ai/aiService';
import type { TutorMessage, TutorSession } from '../types/pharma';

const SUGGESTED_PROMPTS = [
  { label: 'Limit Test for Chloride', prompt: 'Explain the principle and precautions of IP Limit Test for Chloride.', tag: 'BP111P' },
  { label: 'Alligation & Dilution', prompt: 'How do I solve alcohol alligation and C1V1 dilution problems?', tag: 'BP107P' },
  { label: 'Spirometry & Vital Capacity', prompt: 'Explain Vital Capacity (VC = TV + IRV + ERV) and spirometry steps.', tag: 'BP208P' },
  { label: 'Cranial Nerve I (Olfactory)', prompt: 'Why is ammonia avoided when testing Cranial Nerve I?', tag: 'BP208P' },
  { label: 'Simple Syrup IP Stability', prompt: 'Why is 66.7% w/w Simple Syrup IP self-preserving without preservatives?', tag: 'BP107P' },
  { label: 'Adult BLS CPR Ratio', prompt: 'Summarize the 30:2 adult CPR guidelines and compression depth.', tag: 'BP208P' },
];

export const AiTutorPage: React.FC = () => {
  const { state, addTutorSession, updateTutorSession } = useAppState();
  const [searchParams] = useSearchParams();

  const [activeSessionId, setActiveSessionId] = useState<string>(
    () => state.tutorSessions[0]?.id ?? 'session-chloride',
  );
  const [selectedSubject, setSelectedSubject] = useState('Pharmaceutical Chemistry');
  const [selectedSem, setSelectedSem] = useState(1);
  const [promptInput, setPromptInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const activeSession =
    state.tutorSessions.find((s) => s.id === activeSessionId) ?? state.tutorSessions[0];

  useEffect(() => {
    const topicParam = searchParams.get('topic');
    const semParam = searchParams.get('sem');
    if (semParam) setSelectedSem(Number(semParam));
    if (topicParam) setPromptInput(`Explain ${topicParam} for B.Pharm practical & viva preparation.`);
  }, [searchParams]);

  const handleNewChat = () => {
    const fresh: TutorSession = {
      id: `session-${Date.now()}`,
      title: `New ${selectedSubject.split(' ')[0]} Thread`,
      subject: selectedSubject,
      semester: selectedSem,
      updatedAt: 'Just now',
      messages: [],
    };
    addTutorSession(fresh);
    setActiveSessionId(fresh.id);
  };

  const sendPrompt = async (
    text: string,
    mode: 'standard' | 'simplify' | 'detailed' | 'viva' = 'standard',
  ) => {
    const clean = text.trim();
    if (!clean || isLoading) return;
    setIsLoading(true);
    setPromptInput('');

    let targetSession = activeSession;
    if (!targetSession) {
      targetSession = {
        id: `session-${Date.now()}`,
        title: clean.slice(0, 32),
        subject: selectedSubject,
        semester: selectedSem,
        updatedAt: 'Just now',
        messages: [],
      };
      addTutorSession(targetSession);
      setActiveSessionId(targetSession.id);
    }

    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const studentMsg: TutorMessage = {
      id: `msg-${Date.now()}-s`,
      role: 'student',
      text: clean,
      timestamp: timeLabel,
    };

    const withStudent: TutorSession = {
      ...targetSession,
      title: targetSession.messages.length === 0 ? clean.slice(0, 34) : targetSession.title,
      subject: selectedSubject,
      semester: selectedSem,
      updatedAt: `Today • ${timeLabel}`,
      messages: [...targetSession.messages, studentMsg],
    };
    updateTutorSession(withStudent);

    const provider = getActiveAiProvider();
    const structured = await provider.askTutor({
      prompt: clean,
      subject: selectedSubject,
      semester: selectedSem,
      mode,
    });

    const tutorMsg: TutorMessage = {
      id: `msg-${Date.now()}-t`,
      role: 'tutor',
      structured,
      timestamp: timeLabel,
    };

    updateTutorSession({
      ...withStudent,
      messages: [...withStudent.messages, tutorMsg],
    });
    setIsLoading(false);
  };

  return (
    <div className="grid grid-cols-12 gap-gutter-xl items-start">
      {/* LEFT PANEL: CONVERSATION HISTORY (3 cols) */}
      <aside aria-labelledby="history-heading" className="col-span-12 lg:col-span-3 rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-2">
          <h2 id="history-heading" className="font-headline text-headline-md text-light-on-surface">
            History
          </h2>
          <button
            type="button"
            onClick={handleNewChat}
            className="inline-flex items-center gap-1 rounded-full bg-frame-dark text-on-frame-dark px-gutter-md py-1 font-label text-label-sm hover:bg-frame-control"
          >
            <span className="material-symbols-outlined text-[15px]">add</span>
            <span>New</span>
          </button>
        </div>

        <div className="space-y-gutter-sm max-h-[520px] overflow-y-auto">
          {state.tutorSessions.map((sess) => {
            const active = sess.id === activeSession?.id;
            return (
              <button
                key={sess.id}
                type="button"
                onClick={() => {
                  setActiveSessionId(sess.id);
                  setSelectedSubject(sess.subject);
                  setSelectedSem(sess.semester);
                }}
                className={`w-full text-left rounded-md p-gutter-md transition-colors ${
                  active
                    ? 'bg-pastel-lavender text-on-pastel-lavender shadow-sm'
                    : 'bg-light-surface border border-light-outline hover:bg-light-surface-muted'
                }`}
              >
                <div className="font-label text-label-md truncate">{sess.title}</div>
                <div className="font-body text-body-sm opacity-80 mt-0.5">
                  Sem {sess.semester} • {sess.updatedAt}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* CENTRE PANEL: MAIN CHAT AREA (6 cols) */}
      <section aria-labelledby="ai-tutor-heading" className="col-span-12 lg:col-span-6 flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div>
            <h1 id="ai-tutor-heading" className="font-headline text-display-lg text-light-on-surface">
              AI Tutor
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Structured B.Pharm explanations with viva follow-ups & quick revision notes
            </p>
          </div>
        </div>

        {/* Subject & Semester Selector Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm rounded-lg bg-light-surface-card border border-light-outline p-gutter-md shadow-sm">
          <select
            aria-label="Select subject"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="sm:col-span-2 rounded-full border border-light-outline bg-light-surface px-gutter-md py-1.5 font-label text-label-sm focus:border-light-primary focus:ring-0"
          >
            {SUBJECTS.map((s) => (
              <option key={s.slug} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Select semester"
            value={selectedSem}
            onChange={(e) => setSelectedSem(Number(e.target.value))}
            className="rounded-full border border-light-outline bg-light-surface px-gutter-md py-1.5 font-label text-label-sm focus:border-light-primary focus:ring-0"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                Semester {n}
              </option>
            ))}
          </select>
        </div>

        {/* 6 Suggested Prompt Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm items-stretch">
          {SUGGESTED_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => sendPrompt(item.prompt)}
              className="text-left rounded-md bg-light-surface-card border border-light-outline p-gutter-md shadow-sm hover:bg-light-surface-muted flex flex-col justify-between gap-1 transition-colors"
            >
              <span className="font-label text-label-md text-light-on-surface">{item.label}</span>
              <span className="font-mono text-[11px] text-light-on-surface-variant">{item.tag}</span>
            </button>
          ))}
        </div>

        {/* Chat Messages */}
        <div className="space-y-gutter-md">
          {(!activeSession || activeSession.messages.length === 0) && (
            <div className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl text-center space-y-1">
              <p className="font-title text-title-md">Start a structured pharmacy study session</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Choose a prompt card above or ask about any practical procedure, reagent role, or viva topic.
              </p>
            </div>
          )}

          {activeSession?.messages.map((msg) =>
            msg.role === 'student' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-lg bg-frame-dark text-on-frame-dark px-gutter-lg py-gutter-md shadow-sm">
                  <p className="font-body text-body-md">{msg.text}</p>
                </div>
              </div>
            ) : (
              msg.structured && (
                <article
                  key={msg.id}
                  className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-xl shadow-ambient space-y-gutter-md"
                >
                  <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline">
                    <div>
                      <h2 className="font-headline text-headline-md">{msg.structured.topic}</h2>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {msg.structured.sourceNote}
                      </p>
                    </div>
                    <Chip label={`Sem ${msg.structured.semester}`} tone="lavender" />
                  </header>

                  <div className="space-y-1">
                    <h3 className="font-label text-label-lg text-light-on-surface">Simple explanation</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {msg.structured.simpleExplanation}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-label text-label-lg text-light-on-surface">Detailed explanation</h3>
                    <p className="font-body text-body-md text-light-on-surface">
                      {msg.structured.detailedExplanation}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    <div className="rounded-md bg-pastel-cyan/50 text-on-pastel-cyan p-gutter-md">
                      <h4 className="font-label text-label-md mb-1">Important points</h4>
                      <ul className="list-disc pl-4 space-y-1 font-body text-body-sm">
                        {msg.structured.importantPoints.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-md bg-pastel-green/50 text-on-pastel-green p-gutter-md">
                      <h4 className="font-label text-label-md mb-1">Practical applications</h4>
                      <ul className="list-disc pl-4 space-y-1 font-body text-body-sm">
                        {msg.structured.practicalApplications.map((app) => (
                          <li key={app}>{app}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-md bg-pastel-yellow/50 text-on-pastel-yellow p-gutter-md">
                    <h3 className="font-label text-label-lg mb-1">Examples & Quick revision</h3>
                    <ul className="list-disc pl-4 space-y-1 font-body text-body-sm">
                      {msg.structured.examplesAndRevision.map((ex) => (
                        <li key={ex}>{ex}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-label text-label-md text-light-on-surface">Follow-up questions</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.structured.followUpQuestions.map((fq) => (
                        <button
                          key={fq}
                          type="button"
                          onClick={() => sendPrompt(fq)}
                          className="rounded-full bg-light-surface-muted hover:bg-pastel-cyan px-3 py-1 font-body text-body-sm transition-colors text-left"
                        >
                          {fq}
                        </button>
                      ))}
                    </div>
                  </div>

                  <footer className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs border-t border-light-outline">
                    <button
                      type="button"
                      onClick={() => sendPrompt(`Simplify: ${msg.structured?.topic}`, 'simplify')}
                      className="rounded-full bg-light-surface-muted text-light-on-surface px-gutter-md py-1 font-label text-label-sm hover:bg-light-outline"
                    >
                      Simplify
                    </button>
                    <button
                      type="button"
                      onClick={() => sendPrompt(`Explain in detail: ${msg.structured?.topic}`, 'detailed')}
                      className="rounded-full bg-light-surface-muted text-light-on-surface px-gutter-md py-1 font-label text-label-sm hover:bg-light-outline"
                    >
                      Explain in detail
                    </button>
                  </footer>
                </article>
              )
            ),
          )}

          {isLoading && (
            <div className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg font-label text-label-md text-light-on-surface-variant animate-pulse">
              Structuring explanation for {selectedSubject}...
            </div>
          )}
        </div>

        {/* Prompt Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(promptInput);
          }}
          className="flex items-center gap-gutter-sm rounded-full bg-light-surface-card border border-light-outline px-gutter-lg py-2 shadow-sm"
        >
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Ask AI Tutor about a practical, mechanism, or calculation..."
            className="flex-1 border-none bg-transparent p-0 font-body text-body-md focus:ring-0"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-1 rounded-full bg-frame-dark text-on-frame-dark px-gutter-lg py-1.5 font-label text-label-sm hover:bg-frame-control disabled:opacity-50"
          >
            <span>Send</span>
            <span className="material-symbols-outlined text-[16px]">send</span>
          </button>
        </form>
      </section>

      {/* RIGHT PANEL: CONTEXT & SOURCE TRANSPARENCY (3 cols) */}
      <aside className="col-span-12 lg:col-span-3 flex flex-col gap-gutter-md">
        <div className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm space-y-2">
          <h2 className="font-headline text-headline-md">Learning Context</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Active Focus: <strong>Semester {selectedSem}</strong> • <strong>{selectedSubject}</strong>
          </p>
          <Chip label="Syllabus Aligned (NEP-2020)" tone="cyan" />
        </div>

        <div className="rounded-lg bg-pastel-cyan/50 text-on-pastel-cyan p-gutter-lg space-y-2">
          <h2 className="font-title text-title-md">Source Transparency</h2>
          <p className="font-body text-body-sm">
            Answers are grounded in the B.Pharm NEP-2020 syllabus &amp; Indian Pharmacopoeia, powered automatically by the workspace Gemini Flash service.
          </p>
        </div>

        <div className="rounded-lg bg-pastel-yellow/55 text-on-pastel-yellow p-gutter-lg space-y-2">
          <h2 className="font-title text-title-md">Quick Revision Slot</h2>
          <ul className="space-y-1.5 font-body text-body-sm list-disc pl-4">
            <li>Limit tests compare Test vs Standard in 50 mL Nessler cylinders after 5 min.</li>
            <li>Alligation: Parts High = Target − Low; Parts Low = High − Target.</li>
            <li>Adult BLS CPR: 30 compressions (5–6 cm) : 2 rescue breaths.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
};

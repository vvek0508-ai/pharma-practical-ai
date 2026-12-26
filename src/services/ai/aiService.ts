import { getExperimentById } from '../../data/pharmaCatalog';
import type {
  CalculationCategoryId,
  CalculationResult,
  Experiment,
  TutorStructuredResponse,
  VivaEvaluation,
  VivaQuestion,
} from '../../types/pharma';

export interface TutorRequest {
  prompt: string;
  subject: string;
  semester: number;
  mode?: 'standard' | 'simplify' | 'detailed' | 'viva';
}

export interface ExperimentQuestionRequest {
  experiment: Experiment;
  question: string;
}

export interface CalculationAssistantRequest {
  category: CalculationCategoryId;
  questionText: string;
  latestResult?: CalculationResult | null;
}

export type PdfQuickAction =
  | 'simplify-procedure'
  | 'generate-viva'
  | 'extract-calc-reagents'
  | 'explain-hinglish'
  | 'custom';

export interface PdfQuestionRequest {
  fileName: string;
  totalPages: number;
  currentPage: number;
  extractedText: string;
  pdfBase64?: string;
  action: PdfQuickAction;
  question: string;
}

export interface PdfAiAnswer {
  title: string;
  sourceMode: 'gemini-pdf-inline' | 'gemini-text' | 'mock-fallback';
  modelUsed?: string;
  summary: string;
  bulletPoints: string[];
  warningNote?: string;
}

export interface PharmaAiProvider {
  readonly id: 'mock' | 'gemini';
  readonly displayName: string;
  askTutor(req: TutorRequest): Promise<TutorStructuredResponse>;
  askAboutExperiment(req: ExperimentQuestionRequest): Promise<string>;
  evaluateVivaAnswer(question: VivaQuestion, studentAnswer: string): Promise<VivaEvaluation>;
  explainCalculation(req: CalculationAssistantRequest): Promise<string>;
  askAboutPdf(req: PdfQuestionRequest): Promise<PdfAiAnswer>;
}

const VERCEL_GEMINI_ENDPOINT = '/api/gemini';
const NETLIFY_GEMINI_ENDPOINT = '/.netlify/functions/gemini';

function parseJsonSafe<T>(raw: string): T {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    }
    throw new Error('Response was not valid JSON');
  }
}

function nowIso(): string {
  return new Date().toISOString();
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildPdfPrompt(req: PdfQuestionRequest): string {
  const actionDirective: Record<PdfQuickAction, string> = {
    'simplify-procedure':
      'Break down the practical procedure from this PDF into beginner-friendly numbered steps with simple everyday explanations.',
    'generate-viva':
      'Generate 5 likely B.Pharm Viva Voce questions with concise model answers grounded strictly in this PDF.',
    'extract-calc-reagents':
      'Extract all chemicals, reagents, apparatus, concentrations, and calculation formulas mentioned in this PDF.',
    'explain-hinglish':
      'Explain the core aim, principle, and lab steps of this practical in clear, friendly Hinglish (easy Hindi + English pharmacy terms) for Indian B.Pharm students.',
    custom: req.question,
  };

  return [
    `You are Pharma Practical AI helping a B.Pharm student study their uploaded practical manual PDF ("${req.fileName}", currently viewing page ${req.currentPage} of ${req.totalPages}).`,
    `Task: ${actionDirective[req.action]}`,
    req.action === 'custom' ? `Student Question: ${req.question}` : `Extra focus: ${req.question}`,
    'Respond cleanly in JSON with keys: "title" (string), "summary" (concise 2-3 sentence overview), and "bulletPoints" (array of 4-8 clear, scannable strings).',
  ].join('\n\n');
}

/**
 * Deterministic, curriculum-grounded fallback provider used when GEMINI_API_KEY
 * is not configured yet in Netlify Environment Variables.
 */
class MockPharmaAiProvider implements PharmaAiProvider {
  readonly id = 'mock' as const;
  readonly displayName = 'Curriculum Engine (Fallback)';

  async askTutor(req: TutorRequest): Promise<TutorStructuredResponse> {
    await delay(200);
    const q = req.prompt.trim();
    const ql = q.toLowerCase();

    if (ql.includes('chloride') || ql.includes('limit test') || ql.includes('silver nitrate')) {
      return {
        id: `resp-${Date.now()}`,
        topic: 'IP Limit Test for Chloride (BP111P)',
        subject: req.subject,
        semester: req.semester,
        sourceNote: 'Mapped to BP111P • Indian Pharmacopoeia Vol. I',
        simpleExplanation:
          req.mode === 'simplify'
            ? 'Chloride ions react with silver nitrate to make cloudy white silver chloride. Compare your Test cylinder against a 25 ppm Standard cylinder—if Test is clearer, it passes!'
            : 'The IP Limit Test for Chloride verifies that trace chloride impurities stay below official pharmacopoeial limits by comparing silver chloride (AgCl) opalescence in matched 50 mL Nessler cylinders.',
        detailedExplanation:
          'Dissolved chloride ions (Cl⁻) react with Ag⁺ from silver nitrate in dilute nitric acid medium to precipitate white silver chloride: Cl⁻ + AgNO₃ → AgCl↓ + NO₃⁻. Dilute HNO₃ prevents interfering carbonates, phosphates, or oxalates from precipitating.',
        importantPoints: [
          'Use matched 50 mL Nessler cylinders viewed against a dark background.',
          'Protect from direct sunlight to prevent darkening of AgCl.',
          'Standard: 1.0 mL of 0.05845% w/v NaCl (25 ppm Cl⁻).',
        ],
        practicalApplications: [
          'Raw-material QC for Sodium Bicarbonate and Magnesium Sulphate IP.',
          'Verifying chloride-free purified water in parenteral manufacturing.',
        ],
        examplesAndRevision: [
          'Observation time: 5 minutes after adding 1.0 mL of 0.1 M AgNO₃.',
          'Pass criterion: Test opalescence < Standard opalescence.',
        ],
        followUpQuestions: [
          'Why is nitric acid preferred over hydrochloric acid?',
          'How does the modified limit test work for potassium permanganate?',
        ],
        createdAt: nowIso(),
      };
    }

    if (ql.includes('alligation') || ql.includes('dilution') || ql.includes('c1v1')) {
      return {
        id: `resp-${Date.now()}`,
        topic: 'Alligation & Dilution Methods (BP107P)',
        subject: req.subject,
        semester: req.semester,
        sourceNote: 'Mapped to BP107P • Pharmaceutical Calculations',
        simpleExplanation:
          'To mix two stock concentrations into a middle strength, Alligation Alternate subtracts target from each stock diagonally to give exact parts of each.',
        detailedExplanation:
          'Parts of Higher Strength = (Target − Lower), and Parts of Lower Strength = (Higher − Target). Sum total parts and scale to your final required volume. For diluting a single stock with pure solvent, use C₁V₁ = C₂V₂.',
        importantPoints: [
          'Ensure both stocks and target share identical units (% w/v or % v/v).',
          'Pure diluent/water counts as 0% active concentration in alligation.',
        ],
        practicalApplications: [
          'Preparing 70% v/v rubbing alcohol from 95% v/v rectified spirit.',
          'Adjusting syrups and IV dextrose concentrations.',
        ],
        examplesAndRevision: [
          '95% + 20% → 40%: Parts 95% = 20, Parts 20% = 55 (Total 75 parts).',
          '100 mL of 10% stock diluted to 500 mL gives 2% w/v.',
        ],
        followUpQuestions: [
          'Why does mixing 50 mL ethanol + 50 mL water yield less than 100 mL?',
          'Show a 3-component alligation example.',
        ],
        createdAt: nowIso(),
      };
    }

    return {
      id: `resp-${Date.now()}`,
      topic: q.length > 52 ? `${q.slice(0, 52)}…` : q,
      subject: req.subject,
      semester: req.semester,
      sourceNote: `Syllabus Grounded • Sem ${req.semester} (${req.subject})`,
      simpleExplanation:
        req.mode === 'simplify'
          ? `In plain terms for ${req.subject}: focus on the core mechanism, why each reagent or apparatus is used, and how the endpoint confirms quality.`
          : `For "${q}" in ${req.subject} (Semester ${req.semester}), connect the official syllabus objective with its underlying mechanism and observation criteria.`,
      detailedExplanation:
        'During B.Pharm practical assessment, structure your answer around 3 pillars: (1) Principle & reaction/pathway, (2) Role of key reagents & glassware controls, and (3) Calculation units + safety precautions.',
      importantPoints: [
        `Aligned to B.Pharm Semester ${req.semester} (${req.subject}).`,
        'Compare test observations side-by-side with an IP reference standard.',
        'Record raw readings with units before applying calculation factors.',
      ],
      practicalApplications: [
        'QC testing in pharmaceutical manufacturing and hospital compounding.',
        'Viva voce preparation for university practical examinations.',
      ],
      examplesAndRevision: [
        'Ensure GEMINI_API_KEY is set in Netlify Environment Variables for live dynamic AI responses.',
      ],
      followUpQuestions: [
        `What are common viva questions on "${q.slice(0, 38)}"?`,
        'Give me a 3-point quick revision checklist.',
      ],
      createdAt: nowIso(),
    };
  }

  async askAboutExperiment(req: ExperimentQuestionRequest): Promise<string> {
    await delay(180);
    const exp = req.experiment;
    const ql = req.question.toLowerCase();

    if (exp.details) {
      if (ql.includes('precaution') || ql.includes('safety')) {
        return `Key precautions for "${exp.title}" (${exp.courseCode}):\n• ${exp.details.precautions.join('\n• ')}`;
      }
      if (ql.includes('principle') || ql.includes('why')) {
        return `Principle (${exp.courseCode}): ${exp.details.principle}`;
      }
      if (ql.includes('reagent') || ql.includes('apparatus')) {
        return `Required items:\n• Apparatus: ${exp.details.apparatus.slice(0, 3).join(', ')}\n• Reagents: ${exp.details.reagents.join(', ')}`;
      }
      if (ql.includes('viva')) {
        return `Likely Viva Questions:\n1. State the aim and underlying principle.\n2. Why is "${exp.details.precautions[0] ?? 'control verification'}" critical?\n3. How do you interpret the final result?`;
      }
      return `For ${exp.title} (${exp.courseCode}, p.${exp.printedSyllabusPage}):\nAim: ${exp.details.aim}\nResult: ${exp.details.result}`;
    }

    return `Syllabus Reference (${exp.courseCode}, Sem ${exp.semester}, Item #${exp.syllabusItemNo}): "${exp.title}".`;
  }

  async evaluateVivaAnswer(question: VivaQuestion, studentAnswer: string): Promise<VivaEvaluation> {
    await delay(200);
    const cleaned = studentAnswer.trim();
    const lower = cleaned.toLowerCase();
    if (!cleaned) {
      return {
        questionId: question.id,
        question: question.question,
        studentAnswer: '(No answer submitted)',
        expectedAnswer: question.expectedAnswer,
        scoreOutOf10: 0,
        positiveFeedback: 'No response was entered before evaluation.',
        missingPoints: question.keyKeywords.slice(0, 3).map((k) => `Include concept: "${k}"`),
        improvementTips: [question.examinerHint],
        topic: question.topic,
      };
    }

    const matched = question.keyKeywords.filter((kw) => lower.includes(kw.toLowerCase()));
    const missing = question.keyKeywords.filter((kw) => !lower.includes(kw.toLowerCase()));
    const ratio = question.keyKeywords.length ? matched.length / question.keyKeywords.length : 0.5;
    const rawScore = Math.min(10, Math.max(2, Math.round(ratio * 9 + (cleaned.length > 65 ? 1 : 0))));

    return {
      questionId: question.id,
      question: question.question,
      studentAnswer: cleaned,
      expectedAnswer: question.expectedAnswer,
      scoreOutOf10: rawScore,
      positiveFeedback:
        matched.length > 0
          ? `Good recall of key concept(s): ${matched.slice(0, 3).join(', ')}.`
          : 'Clear attempt; include exact pharmacopoeial terminology for higher marks.',
      missingPoints:
        missing.length > 0
          ? missing.slice(0, 3).map((m) => `Mention "${m}".`)
          : ['All core rubric keywords covered!'],
      improvementTips: [question.examinerHint],
      topic: question.topic,
    };
  }

  async explainCalculation(req: CalculationAssistantRequest): Promise<string> {
    await delay(160);
    if (req.latestResult) {
      return `Breakdown for ${req.latestResult.summaryTitle}:\n• Formula: ${req.latestResult.formulaUsed}\n• Result: ${req.latestResult.primaryValue}\n• Tip: ${req.latestResult.notes[0] ?? 'Double-check units before compounding.'}`;
    }
    return 'Identify known values with matching units and run "Calculate Step-by-Step" above.';
  }

  async askAboutPdf(req: PdfQuestionRequest): Promise<PdfAiAnswer> {
    await delay(220);
    const snippet = req.extractedText.trim().slice(0, 320);
    const hasText = snippet.length > 30;

    if (req.action === 'explain-hinglish') {
      return {
        title: `Hinglish Summary — ${req.fileName} (Page ${req.currentPage})`,
        sourceMode: 'mock-fallback',
        summary: hasText
          ? `Page ${req.currentPage} ke text ke hisaab se is practical ka main focus aim, principle aur step-by-step lab observation samajhna hai.`
          : `Ye PDF scanned image lag rahi hai. Netlify me GEMINI_API_KEY set karne ke baad Gemini isko seedha padh kar Hinglish me samjha dega.`,
        bulletPoints: [
          'Aim samjho: Experiment kis compound ya parameter ko test/prepare kar raha hai.',
          'Reagents & Role: Har chemical kyun dala jata hai (acidic medium, indicator, masking agent).',
          'Precaution: Glassware saaf rakho aur readings parallax error ke bina note karo.',
          hasText ? `Extracted excerpt: "${snippet}..."` : 'Scanned PDF loaded — ready for Gemini inline vision.',
        ],
        warningNote: 'Fallback mode: configure GEMINI_API_KEY in Netlify Environment Variables for live PDF AI.',
      };
    }

    if (req.action === 'generate-viva') {
      return {
        title: `Sample Viva Questions — ${req.fileName}`,
        sourceMode: 'mock-fallback',
        summary: `Starter viva questions for Page ${req.currentPage}.`,
        bulletPoints: [
          'Q1: State the exact aim and underlying chemical/physiological principle of this experiment.',
          'Q2: Why is each primary reagent or apparatus selected in this procedure?',
          'Q3: What is the expected endpoint/observation and official acceptance limit?',
          'Q4: Name two critical lab precautions and what error happens if skipped.',
          'Q5: Mention one real-world pharmaceutical QC or clinical application.',
        ],
        warningNote: 'Fallback mode: configure GEMINI_API_KEY in Netlify Environment Variables for live PDF viva generation.',
      };
    }

    if (req.action === 'extract-calc-reagents') {
      return {
        title: `Reagents & Calculations — Page ${req.currentPage}`,
        sourceMode: 'mock-fallback',
        summary: hasText
          ? `Extracted text snippet from Page ${req.currentPage} is ready for reagent & formula extraction.`
          : `No selectable text found on Page ${req.currentPage} (likely scanned).`,
        bulletPoints: [
          hasText ? `Page text preview: "${snippet}..."` : 'Scanned page detected: base64 PDF ready for Gemini.',
          'Verify standard solution normalities (e.g., 0.1 M / 0.1 N) and blank corrections.',
          'Use Calculation Lab for instant C1V1, alligation, or molarity verification.',
        ],
        warningNote: 'Fallback mode: configure GEMINI_API_KEY in Netlify Environment Variables for live extraction.',
      };
    }

    return {
      title: `Study Guide — ${req.fileName} (Page ${req.currentPage})`,
      sourceMode: 'mock-fallback',
      summary: hasText
        ? `Previewing extracted text from Page ${req.currentPage} of "${req.fileName}".`
        : `Your PDF "${req.fileName}" (${req.totalPages} pages) is loaded and previewable.`,
      bulletPoints: [
        hasText ? `Detected page excerpt: "${snippet}..."` : 'PDF loaded as base64 + canvas preview.',
        'Step 1: Review Aim & Principle before entering the lab.',
        'Step 2: Double-check reagent concentrations and safety precautions.',
        'Step 3: Practice 3–5 viva questions from the Viva Quick Action button.',
      ],
      warningNote: 'Fallback mode: configure GEMINI_API_KEY in Netlify Environment Variables for live Gemini answers.',
    };
  }
}

/**
 * Live Google Gemini provider routed securely through `/.netlify/functions/gemini`,
 * keeping GEMINI_API_KEY strictly on the server side.
 */
class NetlifyFunctionGeminiProvider implements PharmaAiProvider {
  readonly id = 'gemini' as const;
  readonly displayName = 'Live Gemini AI (Netlify Function)';
  private fallback = new MockPharmaAiProvider();

  private async generateContent(
    parts: Array<Record<string, unknown>>,
    expectJson = false,
  ): Promise<{ text: string; modelUsed: string }> {
    let res = await fetch(VERCEL_GEMINI_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parts, expectJson }),
    });

    // Fall back to Netlify Functions path if /api/gemini is not mounted
    if (res.status === 404) {
      res = await fetch(NETLIFY_GEMINI_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parts, expectJson }),
      });
    }

    const data = (await res.json().catch(() => ({}))) as {
      text?: string;
      modelUsed?: string;
      error?: string;
    };

    if (!res.ok || !data.text) {
      throw new Error(data.error || `AI endpoint HTTP ${res.status}`);
    }

    return { text: data.text, modelUsed: data.modelUsed || 'gemini-flash' };
  }

  async askTutor(req: TutorRequest): Promise<TutorStructuredResponse> {
    try {
      const modeHint =
        req.mode === 'simplify'
          ? 'Use very simple beginner-friendly analogies.'
          : req.mode === 'detailed'
            ? 'Provide thorough B.Pharm exam-depth detail including reactions/pathways.'
            : 'Keep explanations clear, structured, and beginner-friendly.';
      const { text, modelUsed } = await this.generateContent(
        [
          {
            text: `You are Pharma Practical AI Tutor for Indian B.Pharm students (NEP-2020 syllabus & Indian Pharmacopoeia).
Subject: ${req.subject} | Semester: ${req.semester}.
${modeHint}
Question: ${req.prompt}

Return valid JSON with exact keys:
{
  "topic": "short title",
  "simpleExplanation": "2-3 easy sentences",
  "detailedExplanation": "3-5 clear sentences",
  "importantPoints": ["3 concise bullets"],
  "practicalApplications": ["2 concise bullets"],
  "examplesAndRevision": ["2 concise bullets"],
  "followUpQuestions": ["2 follow-up questions"]
}`,
          },
        ],
        true,
      );
      const parsed = parseJsonSafe<Partial<TutorStructuredResponse>>(text);
      return {
        id: `resp-${Date.now()}`,
        topic: parsed.topic || req.prompt.slice(0, 48),
        subject: req.subject,
        semester: req.semester,
        sourceNote: `Live ${modelUsed} • Sem ${req.semester} (${req.subject})`,
        simpleExplanation: parsed.simpleExplanation || 'See detailed explanation below.',
        detailedExplanation: parsed.detailedExplanation || text,
        importantPoints: parsed.importantPoints ?? [],
        practicalApplications: parsed.practicalApplications ?? [],
        examplesAndRevision: parsed.examplesAndRevision ?? [],
        followUpQuestions: parsed.followUpQuestions ?? [],
        createdAt: nowIso(),
      };
    } catch (err) {
      const fb = await this.fallback.askTutor(req);
      return {
        ...fb,
        sourceNote: `Fallback (${err instanceof Error ? err.message : 'Gemini service unavailable'})`,
      };
    }
  }

  async askAboutExperiment(req: ExperimentQuestionRequest): Promise<string> {
    try {
      const d = req.experiment.details;
      const context = d
        ? `Aim: ${d.aim}\nPrinciple: ${d.principle}\nReagents: ${d.reagents.join(', ')}\nProcedure: ${d.procedure.join(' ')}\nPrecautions: ${d.precautions.join(' ')}`
        : `Syllabus wording: ${req.experiment.title}. Note: ${req.experiment.extractionNote}`;

      const { text } = await this.generateContent([
        {
          text: `You are a helpful B.Pharm practical lab mentor. Answer concisely using short bullet points.
Experiment: ${req.experiment.courseCode} — ${req.experiment.title} (Sem ${req.experiment.semester})
Context: ${context}
Student Question: ${req.question}`,
        },
      ]);
      return text;
    } catch (err) {
      const fb = await this.fallback.askAboutExperiment(req);
      return `${fb}\n\n(Fallback note: ${err instanceof Error ? err.message : 'Gemini service unavailable'})`;
    }
  }

  async evaluateVivaAnswer(question: VivaQuestion, studentAnswer: string): Promise<VivaEvaluation> {
    if (!studentAnswer.trim()) {
      return this.fallback.evaluateVivaAnswer(question, studentAnswer);
    }
    try {
      const { text } = await this.generateContent(
        [
          {
            text: `You are an encouraging B.Pharm Viva Examiner. Grade the student's oral answer fairly from 0 to 10.
Question: ${question.question}
Expected Answer: ${question.expectedAnswer}
Student Answer: ${studentAnswer}

Return JSON with exact keys:
{
  "scoreOutOf10": number,
  "positiveFeedback": "1-2 sentences",
  "missingPoints": ["up to 3 short strings"],
  "improvementTips": ["1-2 short tips"]
}`,
          },
        ],
        true,
      );
      const parsed = parseJsonSafe<Partial<VivaEvaluation>>(text);
      return {
        questionId: question.id,
        question: question.question,
        studentAnswer,
        expectedAnswer: question.expectedAnswer,
        scoreOutOf10: Math.min(10, Math.max(0, Number(parsed.scoreOutOf10) || 6)),
        positiveFeedback: parsed.positiveFeedback || 'Evaluated by live Gemini AI.',
        missingPoints: parsed.missingPoints ?? [],
        improvementTips: parsed.improvementTips ?? [question.examinerHint],
        topic: question.topic,
      };
    } catch {
      return this.fallback.evaluateVivaAnswer(question, studentAnswer);
    }
  }

  async explainCalculation(req: CalculationAssistantRequest): Promise<string> {
    try {
      const { text } = await this.generateContent([
        {
          text: `Explain this B.Pharm pharmaceutical calculation clearly for a beginner student (${req.category}):
Problem: ${req.questionText}
Computed Result: ${req.latestResult?.primaryValue ?? 'N/A'}
Formula: ${req.latestResult?.formulaUsed ?? 'Standard pharmacopoeial formula'}
Keep the explanation concise, practical, and easy to follow.`,
        },
      ]);
      return text;
    } catch {
      return this.fallback.explainCalculation(req);
    }
  }

  async askAboutPdf(req: PdfQuestionRequest): Promise<PdfAiAnswer> {
    const prompt = buildPdfPrompt(req);
    const hasExtractedText = req.extractedText.trim().length > 80;
    const canSendInlinePdf = Boolean(req.pdfBase64) && (!hasExtractedText || (req.pdfBase64?.length ?? 0) < 12_000_000);

    try {
      const parts: Array<Record<string, unknown>> = [];
      if (canSendInlinePdf && req.pdfBase64) {
        parts.push({
          inlineData: {
            mimeType: 'application/pdf',
            data: req.pdfBase64,
          },
        });
        parts.push({ text: prompt });
      } else {
        parts.push({
          text: `${prompt}\n\nExtracted PDF Text (around page ${req.currentPage}):\n${req.extractedText.slice(0, 28000)}`,
        });
      }

      const { text, modelUsed } = await this.generateContent(parts, true);
      const parsed = parseJsonSafe<Partial<PdfAiAnswer>>(text);
      return {
        title: parsed.title || `${req.fileName} — AI Study Notes`,
        sourceMode: canSendInlinePdf ? 'gemini-pdf-inline' : 'gemini-text',
        modelUsed,
        summary: parsed.summary || 'Generated by Gemini AI.',
        bulletPoints: parsed.bulletPoints ?? [],
      };
    } catch (err) {
      const fb = await this.fallback.askAboutPdf(req);
      return {
        ...fb,
        warningNote: `Fallback: ${err instanceof Error ? err.message : 'Unable to reach Netlify Gemini function'}`,
      };
    }
  }
}

export function getActiveAiProvider(): PharmaAiProvider {
  return new NetlifyFunctionGeminiProvider();
}

export function getExperimentSummaryForTutor(expId: string): string {
  const exp = getExperimentById(expId);
  return exp ? `${exp.courseCode}: ${exp.title}` : expId;
}

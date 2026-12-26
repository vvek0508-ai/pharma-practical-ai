import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Chip } from '../components/ui/Primitives';
import {
  type PdfAiAnswer,
  type PdfQuickAction,
  getActiveAiProvider,
} from '../services/ai/aiService';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface LoadedPdfState {
  fileName: string;
  sizeLabel: string;
  totalPages: number;
  pageTexts: string[];
  pdfBase64?: string;
  isLikelyScanned: boolean;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export const MyPdfStudyPage: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  const [pdfMeta, setPdfMeta] = useState<LoadedPdfState | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1.15);
  const [showTextTab, setShowTextTab] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState('');

  const [customQuestion, setCustomQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [answers, setAnswers] = useState<PdfAiAnswer[]>([]);

  // Render active PDF page onto canvas whenever page/zoom/pdf changes
  useEffect(() => {
    let cancelled = false;
    async function renderPage() {
      const doc = pdfDocRef.current;
      const canvas = canvasRef.current;
      if (!doc || !canvas || !pdfMeta) return;
      try {
        const page = await doc.getPage(currentPage);
        if (cancelled) return;
        const viewport = page.getViewport({ scale: zoom });
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      } catch {
        // Ignore cancelled render task
      }
    }
    renderPage();
    return () => {
      cancelled = true;
    };
  }, [pdfMeta, currentPage, zoom]);

  const handleFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setParseError('Please upload a valid .pdf practical manual file.');
      return;
    }
    setParseError('');
    setIsParsing(true);
    setAnswers([]);

    try {
      const buffer = await file.arrayBuffer();
      const base64 = buffer.byteLength <= 11_500_000 ? arrayBufferToBase64(buffer) : undefined;
      const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
      const doc = await loadingTask.promise;
      pdfDocRef.current = doc;

      const totalPages = doc.numPages;
      const pagesToExtract = Math.min(totalPages, 25);
      const pageTexts: string[] = [];
      let totalChars = 0;

      for (let p = 1; p <= pagesToExtract; p++) {
        const page = await doc.getPage(p);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item) => ('str' in item ? item.str : ''))
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
        totalChars += pageText.length;
        pageTexts.push(pageText);
      }

      setPdfMeta({
        fileName: file.name,
        sizeLabel: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        totalPages,
        pageTexts,
        pdfBase64: base64,
        isLikelyScanned: totalChars < 120,
      });
      setCurrentPage(1);
    } catch (err) {
      setParseError(
        err instanceof Error ? `Could not read PDF: ${err.message}` : 'Failed to parse PDF file.',
      );
    } finally {
      setIsParsing(false);
    }
  };

  const runAiStudyAction = async (action: PdfQuickAction, promptText?: string) => {
    if (!pdfMeta || isAsking) return;
    const question =
      (promptText ?? customQuestion).trim() ||
      'Summarize this practical clearly for a B.Pharm student.';
    setIsAsking(true);
    if (action === 'custom') setCustomQuestion('');

    const currentText = pdfMeta.pageTexts[currentPage - 1] ?? '';
    const nearbyContext = [
      currentText,
      pdfMeta.pageTexts.slice(0, 8).join('\n\n'),
    ]
      .filter(Boolean)
      .join('\n\n--- Full Excerpt ---\n');

    const provider = getActiveAiProvider();
    const result = await provider.askAboutPdf({
      fileName: pdfMeta.fileName,
      totalPages: pdfMeta.totalPages,
      currentPage,
      extractedText: nearbyContext,
      pdfBase64: pdfMeta.pdfBase64,
      action,
      question,
    });

    setAnswers((prev) => [result, ...prev]);
    setIsAsking(false);
  };

  const aiProvider = getActiveAiProvider();

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div className="space-y-1">
          <h1 className="font-headline text-display-lg text-light-on-surface">My Practical PDF</h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-2xl">
            Upload any college practical manual or lab record PDF, preview pages cleanly, and ask{' '}
            <strong>{aiProvider.displayName}</strong> for simplified steps, viva prep, calculations, or Hinglish explanations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <Chip
            label={aiProvider.id === 'gemini' ? 'Live Gemini Flash Active' : 'Curriculum Preview Mode'}
            tone={aiProvider.id === 'gemini' ? 'green' : 'cyan'}
            icon={aiProvider.id === 'gemini' ? 'auto_awesome' : 'menu_book'}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full bg-frame-dark text-on-frame-dark px-gutter-lg py-2 font-label text-label-md hover:bg-frame-control"
          >
            <span className="material-symbols-outlined text-[18px]">upload_file</span>
            <span>{pdfMeta ? 'Upload Another PDF' : 'Choose PDF File'}</span>
          </button>
        </div>
      </section>

      {parseError && (
        <div className="rounded-lg bg-pastel-pink text-on-pastel-pink p-gutter-md font-body text-body-md">
          {parseError}
        </div>
      )}

      {/* Upload Dropzone when no PDF is loaded */}
      {!pdfMeta ? (
        <section
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
          }}
          className={`rounded-xl border-2 border-dashed p-10 sm:p-14 text-center transition-colors bg-light-surface-card space-y-gutter-md ${
            isDragging ? 'border-frame-dark bg-pastel-cyan/30' : 'border-light-outline-dashed'
          }`}
        >
          <div className="mx-auto w-14 h-14 rounded-full bg-pastel-cyan text-on-pastel-cyan flex items-center justify-center">
            <span className="material-symbols-outlined text-[28px]">picture_as_pdf</span>
          </div>
          <div className="space-y-1">
            <h2 className="font-headline text-headline-md">
              {isParsing ? 'Reading PDF pages...' : 'Drop your B.Pharm Practical Manual PDF here'}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-lg mx-auto">
              Works with both selectable-text manuals and scanned lab handbooks (up to ~11.5 MB for direct Gemini PDF vision).
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-gutter-sm pt-2">
            <button
              type="button"
              disabled={isParsing}
              onClick={() => fileInputRef.current?.click()}
              className="rounded-full bg-frame-dark text-on-frame-dark px-gutter-xl py-2.5 font-label text-label-md hover:bg-frame-control disabled:opacity-50"
            >
              {isParsing ? 'Loading PDF...' : 'Browse Local PDF'}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm pt-4 max-w-3xl mx-auto text-left">
            {[
              { title: 'Simplify Procedure', desc: 'Beginner-friendly step breakdown', tone: 'bg-pastel-cyan/50 text-on-pastel-cyan' },
              { title: 'Generate Viva Questions', desc: '5 likely viva Q&As from your file', tone: 'bg-pastel-lavender/50 text-on-pastel-lavender' },
              { title: 'Extract Reagents & Calc', desc: 'Pull formulas, molarities & apparatus', tone: 'bg-pastel-green/50 text-on-pastel-green' },
              { title: 'Explain in Hinglish', desc: 'Easy Hindi + English lab summary', tone: 'bg-pastel-yellow/55 text-on-pastel-yellow' },
            ].map((card) => (
              <div key={card.title} className={`rounded-md p-gutter-md ${card.tone}`}>
                <div className="font-label text-label-md">{card.title}</div>
                <div className="font-body text-body-sm opacity-90">{card.desc}</div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        /* Active PDF Preview + AI Study Workspace */
        <div className="grid grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT: PDF Page Previewer (7 cols) */}
          <section className="col-span-12 lg:col-span-7 rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-ambient space-y-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline">
              <div className="min-w-0">
                <h2 className="font-headline text-headline-md truncate">{pdfMeta.fileName}</h2>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {pdfMeta.totalPages} pages • {pdfMeta.sizeLabel}
                  </span>
                  <Chip
                    label={pdfMeta.isLikelyScanned ? 'Scanned PDF (Inline Vision Ready)' : 'Text-Readable PDF'}
                    tone={pdfMeta.isLikelyScanned ? 'yellow' : 'green'}
                  />
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowTextTab((v) => !v)}
                  className="rounded-full bg-light-surface-muted hover:bg-light-outline px-3 py-1 font-label text-label-sm"
                >
                  {showTextTab ? 'Visual Page' : 'Extracted Text'}
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
                  aria-label="Zoom out PDF"
                  className="w-8 h-8 rounded-full bg-light-surface-muted flex items-center justify-center hover:bg-light-outline"
                >
                  <span className="material-symbols-outlined text-[16px]">remove</span>
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))))}
                  aria-label="Zoom in PDF"
                  className="w-8 h-8 rounded-full bg-light-surface-muted flex items-center justify-center hover:bg-light-outline"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                </button>
              </div>
            </header>

            {/* Page Controls */}
            <div className="flex items-center justify-between gap-2 bg-light-surface rounded-full px-gutter-md py-1.5 border border-light-outline">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 font-label text-label-sm hover:bg-light-surface-muted disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                <span>Prev</span>
              </button>
              <span className="font-mono text-mono-sm">
                Page {currentPage} of {pdfMeta.totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= pdfMeta.totalPages}
                onClick={() => setCurrentPage((p) => Math.min(pdfMeta.totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 font-label text-label-sm hover:bg-light-surface-muted disabled:opacity-40"
              >
                <span>Next</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>
            </div>

            {showTextTab ? (
              <div className="rounded-md bg-light-surface border border-light-outline p-gutter-lg max-h-[600px] overflow-y-auto font-body text-body-md text-light-on-surface whitespace-pre-wrap">
                {pdfMeta.pageTexts[currentPage - 1]
                  ? pdfMeta.pageTexts[currentPage - 1]
                  : 'No selectable text detected on this page (likely scanned image). Gemini 2.5 Flash can still read this page directly via PDF inline vision.'}
              </div>
            ) : (
              <div className="rounded-md bg-light-surface border border-light-outline p-gutter-sm max-h-[620px] overflow-auto flex justify-center">
                <canvas ref={canvasRef} className="shadow-sm rounded-sm bg-white max-w-full h-auto" />
              </div>
            )}
          </section>

          {/* RIGHT: AI Study Mode Panel (5 cols) */}
          <aside className="col-span-12 lg:col-span-5 flex flex-col gap-gutter-md">
            <section className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-ambient space-y-gutter-md">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-full bg-pastel-lavender text-on-pastel-lavender flex items-center justify-center">
                  <span className="material-symbols-outlined text-[19px]">auto_awesome</span>
                </span>
                <div>
                  <h2 className="font-headline text-headline-md">AI Study Mode</h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    One-click actions or ask any custom question
                  </p>
                </div>
              </div>

              {/* 4 Quick Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  disabled={isAsking}
                  onClick={() => runAiStudyAction('simplify-procedure', 'Simplify the procedure cleanly')}
                  className="text-left rounded-md bg-pastel-cyan text-on-pastel-cyan p-gutter-md hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  <div className="font-label text-label-md flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[17px]">format_list_numbered</span>
                    <span>Simplify Procedure</span>
                  </div>
                  <div className="font-body text-body-sm opacity-85 mt-0.5">Beginner step-by-step guide</div>
                </button>

                <button
                  type="button"
                  disabled={isAsking}
                  onClick={() => runAiStudyAction('generate-viva', 'Generate 5 viva questions and model answers')}
                  className="text-left rounded-md bg-pastel-lavender text-on-pastel-lavender p-gutter-md hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  <div className="font-label text-label-md flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[17px]">record_voice_over</span>
                    <span>Generate Viva Questions</span>
                  </div>
                  <div className="font-body text-body-sm opacity-85 mt-0.5">Oral exam Q&As from PDF</div>
                </button>

                <button
                  type="button"
                  disabled={isAsking}
                  onClick={() =>
                    runAiStudyAction('extract-calc-reagents', 'Extract all calculations, formulas & reagents')
                  }
                  className="text-left rounded-md bg-pastel-green text-on-pastel-green p-gutter-md hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  <div className="font-label text-label-md flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[17px]">science</span>
                    <span>Extract Calc & Reagents</span>
                  </div>
                  <div className="font-body text-body-sm opacity-85 mt-0.5">Formulas, molarities & glassware</div>
                </button>

                <button
                  type="button"
                  disabled={isAsking}
                  onClick={() => runAiStudyAction('explain-hinglish', 'Explain this practical simply in Hinglish')}
                  className="text-left rounded-md bg-pastel-yellow text-on-pastel-yellow p-gutter-md hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  <div className="font-label text-label-md flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[17px]">translate</span>
                    <span>Explain in Hinglish</span>
                  </div>
                  <div className="font-body text-body-sm opacity-85 mt-0.5">Easy Hindi + English summary</div>
                </button>
              </div>

              {/* Custom Question Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAiStudyAction('custom');
                }}
                className="flex items-center gap-2 pt-1"
              >
                <input
                  type="text"
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  placeholder={`Ask AI about Page ${currentPage} or entire PDF...`}
                  className="flex-1 rounded-full border border-light-outline bg-light-surface px-gutter-md py-2 font-body text-body-sm focus:border-light-primary focus:ring-0"
                />
                <button
                  type="submit"
                  disabled={isAsking}
                  className="inline-flex items-center gap-1 rounded-full bg-frame-dark text-on-frame-dark px-gutter-md py-2 font-label text-label-sm hover:bg-frame-control disabled:opacity-50"
                >
                  <span>Ask</span>
                  <span className="material-symbols-outlined text-[16px]">send</span>
                </button>
              </form>

              {isAsking && (
                <div className="rounded-md bg-light-surface p-gutter-md font-label text-label-sm text-light-on-surface-variant animate-pulse">
                  Analysing {pdfMeta.fileName} with {aiProvider.displayName}...
                </div>
              )}
            </section>

            {/* AI Study Output Cards */}
            <div className="space-y-gutter-md max-h-[540px] overflow-y-auto pr-1">
              {answers.length === 0 ? (
                <div className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg text-light-on-surface-variant font-body text-body-sm">
                  Tap any Quick Action above (like <strong>Simplify Procedure</strong> or{' '}
                  <strong>Explain in Hinglish</strong>) to turn this PDF into scannable study cards.
                </div>
              ) : (
                answers.map((ans, idx) => (
                  <article
                    key={idx}
                    className="rounded-lg bg-light-surface-card border border-light-outline p-gutter-lg shadow-sm space-y-gutter-sm"
                  >
                    <header className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-light-outline">
                      <h3 className="font-headline text-title-md text-light-on-surface">{ans.title}</h3>
                      <Chip
                        label={ans.modelUsed ? ans.modelUsed : ans.sourceMode === 'mock-fallback' ? 'Curriculum Preview' : 'Gemini AI'}
                        tone={ans.sourceMode === 'mock-fallback' ? 'yellow' : 'green'}
                      />
                    </header>
                    {ans.warningNote && (
                      <div className="rounded-md bg-pastel-yellow/60 text-on-pastel-yellow px-3 py-2 font-body text-body-sm">
                        {ans.warningNote}
                      </div>
                    )}
                    <p className="font-body text-body-md text-light-on-surface">{ans.summary}</p>
                    <ul className="space-y-1.5 list-disc pl-5 font-body text-body-sm text-light-on-surface-variant">
                      {ans.bulletPoints.map((pt, bIdx) => (
                        <li key={bIdx}>{pt}</li>
                      ))}
                    </ul>
                  </article>
                ))
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

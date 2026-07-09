import { useCallback, useMemo, useState } from 'react';
import TopNav from './components/TopNav';
import KpiCards from './components/KpiCards';
import Dropzone from './components/Dropzone';
import VerdictCard from './components/VerdictCard';
import HistoryTable from './components/HistoryTable';
import ComplianceSection from './components/ComplianceSection';
import ApiDocsSection from './components/ApiDocsSection';
import { useHotDogClassifier } from './hooks/useHotDogClassifier';
import type { ClassificationResult } from './types';

const MODEL_VERSION = 'MobileNet v2 1.0';
const MAX_HISTORY = 30; // cap in-memory session history; evicted entries release their object URLs

function toCsv(history: ClassificationResult[]): string {
  const header = ['id', 'fileName', 'verdict', 'confidence', 'inferenceMs', 'processedAt'];
  const rows = history.map((r) =>
    [r.id, r.fileName, r.verdict, r.confidence.toFixed(4), r.inferenceMs.toFixed(1), new Date(r.processedAt).toISOString()].join(','),
  );
  return [header.join(','), ...rows].join('\n');
}

function App() {
  const classifier = useHotDogClassifier();
  const [history, setHistory] = useState<ClassificationResult[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      try {
        const result = await classifier.classify(file);
        setHistory((h) => {
          const next = [result, ...h];
          if (next.length > MAX_HISTORY) {
            for (const evicted of next.slice(MAX_HISTORY)) {
              URL.revokeObjectURL(evicted.imageUrl);
            }
            return next.slice(0, MAX_HISTORY);
          }
          return next;
        });
        setCurrentId(result.id);
      } catch {
        // error state surfaced via classifier.status / classifier.error
      }
    },
    [classifier],
  );

  const handleExportCsv = useCallback(() => {
    const blob = new Blob([toCsv(history)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hotdog-classification-audit-log.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [history]);

  const current = useMemo(
    () => history.find((r) => r.id === currentId) ?? null,
    [history, currentId],
  );

  const kpis = useMemo(() => {
    if (history.length === 0) {
      return { imagesClassified: 0, hotDogRate: null, avgInferenceMs: null };
    }
    const hotDogs = history.filter((r) => r.verdict === 'HOT_DOG').length;
    const avgMs = history.reduce((sum, r) => sum + r.inferenceMs, 0) / history.length;
    return {
      imagesClassified: history.length,
      hotDogRate: hotDogs / history.length,
      avgInferenceMs: avgMs,
    };
  }, [history]);

  const isBusy = classifier.status === 'classifying';
  const modelLoading = classifier.status === 'loading-model';
  const isFatalModelError = classifier.status === 'error' && !classifier.modelReady;
  const isTransientError = classifier.status === 'error' && classifier.modelReady;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <TopNav />

      <main id="dashboard" className="scroll-mt-20 mx-auto max-w-7xl px-6 py-10 flex flex-col gap-8">
        <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 shadow-sm">
          <div className="max-w-3xl">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Enterprise-grade hot dog classification, zero data egress.
            </h1>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Every image is classified <span className="font-medium text-zinc-900 dark:text-zinc-200">100% on-device</span> using
              TensorFlow.js with a self-hosted model — your images never leave the browser, never touch a
              server, and are never stored. Zero data egress by architecture, not policy.
            </p>
          </div>
        </section>

        <KpiCards
          imagesClassified={kpis.imagesClassified}
          hotDogRate={kpis.hotDogRate}
          avgInferenceMs={kpis.avgInferenceMs}
          modelVersion={MODEL_VERSION}
        />

        <section className="grid gap-4">
          {modelLoading && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              Warming up model (MobileNet v2, ~13MB) — this only happens once per session…
            </div>
          )}
          {isFatalModelError && (
            <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-800 dark:text-red-300 flex items-center justify-between gap-4">
              <span>
                Couldn't load the model{classifier.error ? `: ${classifier.error}` : '.'} Check your
                connection and retry.
              </span>
              <button
                type="button"
                onClick={classifier.retryLoadModel}
                className="shrink-0 rounded-md border border-red-300 dark:border-red-800 px-3 py-1 text-xs font-medium hover:bg-red-100 dark:hover:bg-red-950/50 transition"
              >
                Retry
              </button>
            </div>
          )}
          {isTransientError && (
            <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-800 dark:text-red-300">
              {classifier.error ?? 'That classification failed.'} Try uploading again.
            </div>
          )}

          <Dropzone disabled={modelLoading || isBusy || isFatalModelError} onFile={handleFile} />

          {isBusy && (
            <div className="text-sm text-zinc-500 dark:text-zinc-500 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-zinc-400 animate-pulse" />
              Classifying…
            </div>
          )}

          {current ? (
            <VerdictCard result={current} />
          ) : (
            !modelLoading && (
              <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 p-8 text-center text-sm text-zinc-500 dark:text-zinc-500">
                Upload an image above to receive a verdict.
              </div>
            )
          )}
        </section>

        <section id="history" className="scroll-mt-20 flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Audit Log
          </h2>
          <HistoryTable history={history} onExportCsv={handleExportCsv} />
        </section>

        <ApiDocsSection />
        <ComplianceSection />
      </main>

      <footer className="border-t border-zinc-200 dark:border-zinc-800 mt-10">
        <div className="mx-auto max-w-7xl px-6 py-6 text-xs text-zinc-500 dark:text-zinc-500 flex flex-col md:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} Frankfurter Vision Enterprise™. All predictions final.</span>
          <span className="font-mono">{MODEL_VERSION} · on-device inference</span>
        </div>
      </footer>
    </div>
  );
}

export default App;

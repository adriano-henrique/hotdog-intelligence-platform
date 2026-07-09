import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import KpiCards from '../components/KpiCards';
import Dropzone from '../components/Dropzone';
import WebcamCapture from '../components/WebcamCapture';
import SampleImages from '../components/SampleImages';
import VerdictCard from '../components/VerdictCard';
import HistoryTable from '../components/HistoryTable';
import type { ClassificationResult, ClassifierState } from '../types';

interface DashboardPageProps {
  classifier: ClassifierState;
  history: ClassificationResult[];
  current: ClassificationResult | null;
  kpis: { imagesClassified: number; hotDogRate: number | null; avgInferenceMs: number | null };
  modelVersion: string;
  onFile: (file: File) => void;
  onExportCsv: () => void;
  onManualReview: (id: string, verdict: 'HOT_DOG' | 'NOT_HOT_DOG') => void;
}

export default function DashboardPage({
  classifier,
  history,
  current,
  kpis,
  modelVersion,
  onFile,
  onExportCsv,
  onManualReview,
}: DashboardPageProps) {
  const isBusy = classifier.status === 'classifying';
  const modelLoading = classifier.status === 'loading-model';
  const isFatalModelError = classifier.status === 'error' && !classifier.modelReady;
  const isTransientError = classifier.status === 'error' && classifier.modelReady;

  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.querySelector(hash);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  return (
    <main id="dashboard" className="scroll-mt-20 mx-auto max-w-7xl px-6 py-9 lg:py-10 flex flex-col gap-9">
      <section className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-7 pb-7 border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Enterprise-grade hot dog classification, zero data egress.
          </h1>
          <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Every image is classified <span className="font-medium text-neutral-900 dark:text-neutral-200">100% on-device</span> using
            TensorFlow.js with a self-hosted model. Your images never leave the browser, never touch a
            server, and are never stored. Zero data egress by architecture, not policy.
          </p>
        </div>

        <dl className="shrink-0 grid grid-cols-2 lg:grid-cols-1 gap-x-8 gap-y-3 lg:text-right">
          <div>
            <dt className="text-xs text-neutral-500 dark:text-neutral-500">System status</dt>
            <dd className="mt-0.5 flex items-center gap-1.5 lg:justify-end text-sm font-medium text-neutral-900 dark:text-neutral-100">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isFatalModelError
                    ? 'bg-red-500'
                    : modelLoading
                      ? 'bg-accent-500 animate-pulse'
                      : 'bg-emerald-500'
                }`}
              />
              {isFatalModelError ? 'Model error' : modelLoading ? 'Warming up' : 'Operational'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500 dark:text-neutral-500">Last classified</dt>
            <dd className="mt-0.5 font-mono text-sm text-neutral-900 dark:text-neutral-100">
              {history[0] ? new Date(history[0].processedAt).toLocaleTimeString() : '—'}
            </dd>
          </div>
        </dl>
      </section>

      <section className="flex flex-col gap-5">
        <KpiCards
          imagesClassified={kpis.imagesClassified}
          hotDogRate={kpis.hotDogRate}
          avgInferenceMs={kpis.avgInferenceMs}
          modelVersion={modelVersion}
        />

        <div className="grid gap-3">
          <div aria-live="polite" className="contents">
            {modelLoading && (
              <div className="rounded-lg border border-accent-200 dark:border-accent-900 bg-accent-50 dark:bg-accent-950/30 px-4 py-3 text-sm text-accent-800 dark:text-accent-300 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-accent-500 animate-pulse" />
                Warming up model (MobileNet v2, ~13MB). This only happens once per session.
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
                  className="shrink-0 flex items-center gap-1.5 rounded-md border border-red-300 dark:border-red-800 px-3 py-1.5 text-xs font-medium hover:bg-red-100 dark:hover:bg-red-950/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 transition"
                >
                  <RefreshCw size={14} strokeWidth={2} />
                  Retry
                </button>
              </div>
            )}
            {isTransientError && (
              <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-800 dark:text-red-300">
                {classifier.error ?? 'That classification failed.'} Try uploading again.
              </div>
            )}
          </div>

          <Dropzone disabled={modelLoading || isBusy || isFatalModelError} onFile={onFile} />

          <WebcamCapture disabled={modelLoading || isBusy || isFatalModelError} onCapture={onFile} />

          <SampleImages
            disabled={modelLoading || isBusy || isFatalModelError}
            onSelectSample={onFile}
          />

          {isBusy && (
            <div className="text-sm text-neutral-500 dark:text-neutral-500 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-neutral-400 animate-pulse" />
              Classifying…
            </div>
          )}

          <div aria-live="polite" className="contents">
            {current ? (
              <VerdictCard result={current} onManualReview={onManualReview} />
            ) : (
              !modelLoading && (
                <div className="rounded-lg border border-dashed border-neutral-300 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/30 px-5 py-5 text-center text-sm text-neutral-500 dark:text-neutral-500">
                  Awaiting image. Verdict, confidence, latency, and audit metadata will appear here.
                </div>
              )
            )}
          </div>
        </div>
      </section>

      <section id="history" className="scroll-mt-20 flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">Audit Log</h2>
        <HistoryTable
          history={history}
          onExportCsv={onExportCsv}
          onManualReview={onManualReview}
        />
      </section>
    </main>
  );
}

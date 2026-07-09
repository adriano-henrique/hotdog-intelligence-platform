import { useState } from 'react';
import { Beef, BeefOff, CircleHelp } from 'lucide-react';
import type { ClassificationResult } from '../types';
import ConfidenceGauge from './ConfidenceGauge';

interface VerdictCardProps {
  result: ClassificationResult;
  onManualReview: (id: string, verdict: 'HOT_DOG' | 'NOT_HOT_DOG') => void;
}

const VERDICT_CONFIG = {
  HOT_DOG: {
    label: 'HOT DOG',
    badgeClass: 'bg-accent-100 text-accent-800 dark:bg-accent-950/50 dark:text-accent-300',
    icon: <Beef size={16} strokeWidth={2} />,
    gaugeVariant: 'hotdog' as const,
  },
  NOT_HOT_DOG: {
    label: 'NOT HOT DOG',
    badgeClass: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300',
    icon: <BeefOff size={16} strokeWidth={2} />,
    gaugeVariant: 'not-hotdog' as const,
  },
  INCONCLUSIVE: {
    label: 'INCONCLUSIVE — flagged for human review',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    icon: <CircleHelp size={16} strokeWidth={2} />,
    gaugeVariant: 'inconclusive' as const,
  },
};

export default function VerdictCard({ result, onManualReview }: VerdictCardProps) {
  const [showAudit, setShowAudit] = useState(false);
  const config = VERDICT_CONFIG[result.verdict];

  return (
    <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm overflow-hidden">
      <div className="grid md:grid-cols-2 gap-0">
        <div className="p-6 flex items-center justify-center bg-neutral-50 dark:bg-neutral-950/40">
          <img
            src={result.imageUrl}
            alt={result.fileName}
            loading="lazy"
            decoding="async"
            className="max-h-72 rounded-md object-contain"
          />
        </div>
        <div className="p-6 flex flex-col gap-4">
          <div>
            <div
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold tracking-wide ${config.badgeClass}`}
            >
              {config.icon}
              {config.label}
            </div>
          </div>

          <ConfidenceGauge confidence={result.confidence} variant={config.gaugeVariant} />

          {result.verdict === 'INCONCLUSIVE' && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/20">
              <div className="text-sm font-medium text-amber-900 dark:text-amber-200">
                Human review required
              </div>
              <p className="mt-1 text-xs text-amber-800/80 dark:text-amber-300/80">
                The model saw a weak or close signal. Resolve this result manually so KPIs and exports use a final verdict.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onManualReview(result.id, 'HOT_DOG')}
                  className="inline-flex items-center gap-1.5 rounded-md bg-accent-700 px-3 py-2 text-xs font-medium text-neutral-50 transition hover:bg-accent-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/60 dark:bg-accent-600 dark:hover:bg-accent-500"
                >
                  <Beef size={14} strokeWidth={2} />
                  Mark hot dog
                </button>
                <button
                  type="button"
                  onClick={() => onManualReview(result.id, 'NOT_HOT_DOG')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 px-3 py-2 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500/40 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  <BeefOff size={14} strokeWidth={2} />
                  Mark not hot dog
                </button>
              </div>
            </div>
          )}

          {result.manualReview && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-300">
              Human-reviewed from {result.originalVerdict ?? 'model output'} at{' '}
              {new Date(result.manualReview.reviewedAt).toLocaleTimeString()}.
            </div>
          )}

          <dl className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div>
              <dt className="text-neutral-500 dark:text-neutral-500">File</dt>
              <dd className="text-neutral-900 dark:text-neutral-100 truncate">{result.fileName}</dd>
            </div>
            <div>
              <dt className="text-neutral-500 dark:text-neutral-500">Timestamp</dt>
              <dd className="text-neutral-900 dark:text-neutral-100">
                {new Date(result.processedAt).toLocaleTimeString()}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500 dark:text-neutral-500">Latency</dt>
              <dd className="text-neutral-900 dark:text-neutral-100">{result.inferenceMs.toFixed(0)} ms</dd>
            </div>
            <div>
              <dt className="text-neutral-500 dark:text-neutral-500">Model</dt>
              <dd className="text-neutral-900 dark:text-neutral-100">MobileNet v2 1.0</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => setShowAudit((v) => !v)}
            className="self-start text-xs font-medium text-accent-700 dark:text-accent-400 hover:underline py-2 -my-2"
          >
            {showAudit ? 'Hide' : 'Show'} raw prediction audit ({result.rawPredictions.length})
          </button>

          {showAudit && (
            <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-t border-neutral-200 dark:border-neutral-800 text-xs font-mono">
              {result.rawPredictions.map((p) => (
                <div key={p.className} className="flex items-center justify-between py-2">
                  <span className="text-neutral-700 dark:text-neutral-300 truncate pr-2">
                    {p.className}
                  </span>
                  <span className="text-neutral-500 dark:text-neutral-500 shrink-0">
                    {(p.probability * 100).toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

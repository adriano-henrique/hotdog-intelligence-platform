import { useState } from 'react';
import { Beef, BeefOff } from 'lucide-react';
import type { ClassificationResult } from '../types';
import ConfidenceGauge from './ConfidenceGauge';

interface VerdictCardProps {
  result: ClassificationResult;
}

export default function VerdictCard({ result }: VerdictCardProps) {
  const [showAudit, setShowAudit] = useState(false);
  const isHotDog = result.verdict === 'HOT_DOG';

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
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold tracking-wide ${
                isHotDog
                  ? 'bg-accent-100 text-accent-800 dark:bg-accent-950/50 dark:text-accent-300'
                  : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
              }`}
            >
              {isHotDog ? <Beef size={16} strokeWidth={2} /> : <BeefOff size={16} strokeWidth={2} />}
              {isHotDog ? 'HOT DOG' : 'NOT HOT DOG'}
            </div>
          </div>

          <ConfidenceGauge confidence={result.confidence} positive={isHotDog} />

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

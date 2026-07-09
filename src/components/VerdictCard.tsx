import { useState } from 'react';
import type { ClassificationResult } from '../types';
import ConfidenceGauge from './ConfidenceGauge';

interface VerdictCardProps {
  result: ClassificationResult;
}

export default function VerdictCard({ result }: VerdictCardProps) {
  const [showAudit, setShowAudit] = useState(false);
  const isHotDog = result.verdict === 'HOT_DOG';

  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
      <div className="grid md:grid-cols-2 gap-0">
        <div className="p-6 flex items-center justify-center bg-zinc-50 dark:bg-zinc-950/40">
          <img
            src={result.imageUrl}
            alt={result.fileName}
            className="max-h-72 rounded-md object-contain"
          />
        </div>
        <div className="p-6 flex flex-col gap-4">
          <div>
            <div
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold tracking-wide ${
                isHotDog
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                  : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
              }`}
            >
              {isHotDog ? '🌭' : '🚫'} {isHotDog ? 'HOT DOG' : 'NOT HOT DOG'}
            </div>
          </div>

          <ConfidenceGauge confidence={result.confidence} positive={isHotDog} />

          <dl className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div>
              <dt className="text-zinc-500 dark:text-zinc-500">File</dt>
              <dd className="text-zinc-900 dark:text-zinc-100 truncate">{result.fileName}</dd>
            </div>
            <div>
              <dt className="text-zinc-500 dark:text-zinc-500">Timestamp</dt>
              <dd className="text-zinc-900 dark:text-zinc-100">
                {new Date(result.processedAt).toLocaleTimeString()}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500 dark:text-zinc-500">Latency</dt>
              <dd className="text-zinc-900 dark:text-zinc-100">{result.inferenceMs.toFixed(0)} ms</dd>
            </div>
            <div>
              <dt className="text-zinc-500 dark:text-zinc-500">Model</dt>
              <dd className="text-zinc-900 dark:text-zinc-100">MobileNet v2 1.0</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => setShowAudit((v) => !v)}
            className="self-start text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline"
          >
            {showAudit ? 'Hide' : 'Show'} raw prediction audit ({result.rawPredictions.length})
          </button>

          {showAudit && (
            <div className="rounded-md border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800 text-xs font-mono">
              {result.rawPredictions.map((p) => (
                <div key={p.className} className="flex items-center justify-between px-3 py-2">
                  <span className="text-zinc-700 dark:text-zinc-300 truncate pr-2">
                    {p.className}
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-500 shrink-0">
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

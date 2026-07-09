import type { ClassificationResult } from '../types';

interface HistoryTableProps {
  history: ClassificationResult[];
  onExportCsv: () => void;
  onManualReview: (id: string, verdict: 'HOT_DOG' | 'NOT_HOT_DOG') => void;
}

export default function HistoryTable({ history, onExportCsv, onManualReview }: HistoryTableProps) {
  if (history.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700 p-8 text-center text-sm text-neutral-500 dark:text-neutral-500">
        No classifications yet. Upload an image above to populate the audit log.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm overflow-hidden">
      <div className="flex items-center justify-end px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
        <button
          type="button"
          onClick={onExportCsv}
          className="text-xs font-medium text-accent-700 dark:text-accent-400 hover:underline py-2 -my-2"
        >
          Export as CSV
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs font-mono">
          <thead>
            <tr className="text-left text-neutral-500 dark:text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
              <th className="px-4 py-2 font-medium">Image</th>
              <th className="px-4 py-2 font-medium">File</th>
              <th className="px-4 py-2 font-medium">Verdict</th>
              <th className="px-4 py-2 font-medium">Confidence</th>
              <th className="px-4 py-2 font-medium">Latency</th>
              <th className="px-4 py-2 font-medium">Time</th>
              <th className="px-4 py-2 font-medium">Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {history.map((r) => (
              <tr key={r.id} className="text-neutral-700 dark:text-neutral-300">
                <td className="px-4 py-2">
                  <img
                    src={r.imageUrl}
                    alt={r.fileName}
                    loading="lazy"
                    decoding="async"
                    className="h-8 w-8 rounded object-cover"
                  />
                </td>
                <td className="px-4 py-2 truncate max-w-[160px]">{r.fileName}</td>
                <td className="px-4 py-2">
                  <span
                    className={
                      r.verdict === 'HOT_DOG'
                        ? 'text-accent-700 dark:text-accent-400 font-semibold'
                        : r.verdict === 'INCONCLUSIVE'
                          ? 'text-amber-700 dark:text-amber-400 font-semibold'
                          : 'text-neutral-500 dark:text-neutral-500'
                    }
                  >
                    {r.verdict === 'HOT_DOG'
                      ? 'HOT DOG'
                      : r.verdict === 'INCONCLUSIVE'
                        ? 'INCONCLUSIVE'
                        : 'NOT HOT DOG'}
                  </span>
                </td>
                <td className="px-4 py-2">{(r.confidence * 100).toFixed(1)}%</td>
                <td className="px-4 py-2">{r.inferenceMs.toFixed(0)} ms</td>
                <td className="px-4 py-2">{new Date(r.processedAt).toLocaleTimeString()}</td>
                <td className="px-4 py-2">
                  {r.verdict === 'INCONCLUSIVE' ? (
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => onManualReview(r.id, 'HOT_DOG')}
                        className="rounded border border-accent-300 px-2 py-1 text-[11px] font-medium text-accent-700 hover:bg-accent-50 dark:border-accent-800 dark:text-accent-400 dark:hover:bg-accent-950/30"
                      >
                        Hot dog
                      </button>
                      <button
                        type="button"
                        onClick={() => onManualReview(r.id, 'NOT_HOT_DOG')}
                        className="rounded border border-neutral-300 px-2 py-1 text-[11px] font-medium text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800"
                      >
                        Not
                      </button>
                    </div>
                  ) : r.manualReview ? (
                    <span className="text-emerald-700 dark:text-emerald-400">Manual</span>
                  ) : (
                    <span className="text-neutral-400 dark:text-neutral-600">Auto</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

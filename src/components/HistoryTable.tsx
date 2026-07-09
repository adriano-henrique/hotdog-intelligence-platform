import type { ClassificationResult } from '../types';

interface HistoryTableProps {
  history: ClassificationResult[];
  onExportCsv: () => void;
}

export default function HistoryTable({ history, onExportCsv }: HistoryTableProps) {
  if (history.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 p-8 text-center text-sm text-zinc-500 dark:text-zinc-500">
        No classifications yet. Upload an image above to populate the audit log.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Classification History
        </h3>
        <button
          type="button"
          onClick={onExportCsv}
          className="text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline"
        >
          Export audit log (CSV)
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs font-mono">
          <thead>
            <tr className="text-left text-zinc-500 dark:text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
              <th className="px-4 py-2 font-medium">Image</th>
              <th className="px-4 py-2 font-medium">File</th>
              <th className="px-4 py-2 font-medium">Verdict</th>
              <th className="px-4 py-2 font-medium">Confidence</th>
              <th className="px-4 py-2 font-medium">Latency</th>
              <th className="px-4 py-2 font-medium">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {history.map((r) => (
              <tr key={r.id} className="text-zinc-700 dark:text-zinc-300">
                <td className="px-4 py-2">
                  <img src={r.imageUrl} alt={r.fileName} className="h-8 w-8 rounded object-cover" />
                </td>
                <td className="px-4 py-2 truncate max-w-[160px]">{r.fileName}</td>
                <td className="px-4 py-2">
                  <span
                    className={
                      r.verdict === 'HOT_DOG'
                        ? 'text-amber-700 dark:text-amber-400 font-semibold'
                        : 'text-zinc-500 dark:text-zinc-500'
                    }
                  >
                    {r.verdict === 'HOT_DOG' ? 'HOT DOG' : 'NOT HOT DOG'}
                  </span>
                </td>
                <td className="px-4 py-2">{(r.confidence * 100).toFixed(1)}%</td>
                <td className="px-4 py-2">{r.inferenceMs.toFixed(0)} ms</td>
                <td className="px-4 py-2">{new Date(r.processedAt).toLocaleTimeString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { useCallback, useMemo, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import TopNav from './components/TopNav';
import DashboardPage from './pages/DashboardPage';
import CompliancePage from './pages/CompliancePage';
import { useHotDogClassifier } from './hooks/useHotDogClassifier';
import type { ClassificationResult } from './types';

const MODEL_VERSION = 'MobileNet v2 1.0';
const MAX_HISTORY = 30; // cap in-memory session history; evicted entries release their object URLs

function csvField(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

function toCsv(history: ClassificationResult[], modelVersion: string): string {
  const header = [
    'fileName',
    'verdict',
    'originalVerdict',
    'manualReview',
    'confidence',
    'inferenceMs',
    'timestamp',
    'modelVersion',
  ];
  const rows = history.map((r) =>
    [
      csvField(r.fileName),
      r.verdict,
      r.originalVerdict ?? '',
      r.manualReview ? `${r.manualReview.verdict} ${new Date(r.manualReview.reviewedAt).toISOString()}` : '',
      r.confidence.toFixed(4),
      r.inferenceMs.toFixed(1),
      new Date(r.processedAt).toISOString(),
      csvField(modelVersion),
    ].join(','),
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

  const handleManualReview = useCallback(
    (id: string, verdict: 'HOT_DOG' | 'NOT_HOT_DOG') => {
      setHistory((items) =>
        items.map((item) =>
          item.id === id
            ? {
                ...item,
                originalVerdict: item.originalVerdict ?? item.verdict,
                verdict,
                manualReview: { verdict, reviewedAt: Date.now() },
              }
            : item,
        ),
      );
    },
    [],
  );

  const handleExportCsv = useCallback(() => {
    const blob = new Blob([toCsv(history, MODEL_VERSION)], { type: 'text/csv' });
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

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 dark:bg-[radial-gradient(circle_at_50%_-20%,oklch(20%_0.035_40)_0%,transparent_34%)]">
        <TopNav />

        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                classifier={classifier}
                history={history}
                current={current}
                kpis={kpis}
                modelVersion={MODEL_VERSION}
                onFile={handleFile}
                onExportCsv={handleExportCsv}
                onManualReview={handleManualReview}
              />
            }
          />
          <Route path="/compliance" element={<CompliancePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <footer className="border-t border-neutral-200 dark:border-neutral-800 mt-10">
          <div className="mx-auto max-w-7xl px-6 py-6 text-xs text-neutral-500 dark:text-neutral-500 flex flex-col md:flex-row items-center justify-between gap-2">
            <span>© {new Date().getFullYear()} Frankfurter Vision Enterprise™. All predictions final.</span>
            <span className="font-mono">{MODEL_VERSION} · on-device inference</span>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;

interface KpiCardsProps {
  imagesClassified: number;
  hotDogRate: number | null; // 0..1
  avgInferenceMs: number | null;
  modelVersion: string;
}

function Card({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
      <div className="text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-500">
        {label}
      </div>
      <div className="mt-2 font-mono text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">{sub}</div>}
    </div>
  );
}

export default function KpiCards({
  imagesClassified,
  hotDogRate,
  avgInferenceMs,
  modelVersion,
}: KpiCardsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Card label="Images Classified" value={imagesClassified.toLocaleString()} sub="this session" />
      <Card
        label="Hot Dog Detection Rate"
        value={hotDogRate === null ? '—' : `${(hotDogRate * 100).toFixed(1)}%`}
        sub="of classified images"
      />
      <Card
        label="Avg Inference Latency"
        value={avgInferenceMs === null ? '—' : `${avgInferenceMs.toFixed(0)} ms`}
        sub="client-side, on-device"
      />
      <Card label="Model Version" value={modelVersion} sub="TensorFlow.js" />
    </div>
  );
}

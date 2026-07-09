interface KpiCardsProps {
  imagesClassified: number;
  hotDogRate: number | null; // 0..1
  avgInferenceMs: number | null;
  modelVersion: string;
}

function SecondaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="text-xs text-neutral-500 dark:text-neutral-500">{label}</div>
      <div className="font-mono text-base font-medium text-neutral-900 dark:text-neutral-100">
        {value}
      </div>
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
    <div className="flex flex-col md:flex-row md:items-start gap-5 md:gap-9 w-full">
      <div className="shrink-0">
        <div className="text-xs uppercase tracking-wide text-neutral-500 dark:text-neutral-500">
          Hot Dog Detection Rate
        </div>
        {hotDogRate === null ? (
          <div className="mt-2 text-sm text-neutral-400 dark:text-neutral-600">
            No data yet. Upload an image to begin
          </div>
        ) : (
          <>
            <div className="mt-1 font-mono text-5xl font-semibold tracking-tight text-accent-700 dark:text-accent-400">
              {(hotDogRate * 100).toFixed(1)}%
            </div>
            <div className="mt-1 text-xs text-neutral-500 dark:text-neutral-500">
              of {imagesClassified.toLocaleString()} image{imagesClassified === 1 ? '' : 's'} this session
            </div>
          </>
        )}
      </div>

      <div className="hidden md:block w-px self-stretch bg-neutral-200 dark:bg-neutral-800" />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-8 gap-y-3 flex-1">
        <SecondaryStat label="Images Classified" value={imagesClassified.toLocaleString()} />
        <SecondaryStat
          label="Avg Inference Latency"
          value={avgInferenceMs === null ? '—' : `${avgInferenceMs.toFixed(0)} ms`}
        />
        <SecondaryStat label="Model Version" value={modelVersion} />
        <SecondaryStat label="Runtime" value="Client-side" />
      </div>
    </div>
  );
}

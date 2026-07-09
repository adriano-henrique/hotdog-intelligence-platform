interface ConfidenceGaugeProps {
  confidence: number; // 0..1
  positive: boolean;
}

export default function ConfidenceGauge({ confidence, positive }: ConfidenceGaugeProps) {
  const pct = Math.round(confidence * 100);
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-500 mb-1">
        <span>Confidence</span>
        <span className="font-mono text-zinc-900 dark:text-zinc-100">{pct}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            positive ? 'bg-amber-500' : 'bg-zinc-500'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

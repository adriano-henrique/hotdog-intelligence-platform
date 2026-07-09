interface ConfidenceGaugeProps {
  confidence: number; // 0..1
  variant: 'hotdog' | 'not-hotdog' | 'inconclusive';
}

const BAR_COLOR: Record<ConfidenceGaugeProps['variant'], string> = {
  hotdog: 'bg-accent-500',
  'not-hotdog': 'bg-neutral-500',
  inconclusive: 'bg-amber-500',
};

export default function ConfidenceGauge({ confidence, variant }: ConfidenceGaugeProps) {
  const pct = Math.round(confidence * 100);
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-500 mb-1">
        <span>Confidence</span>
        <span className="font-mono text-neutral-900 dark:text-neutral-100">{pct}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
        <div
          className={`h-full w-full rounded-full origin-left ${BAR_COLOR[variant]}`}
          style={{
            transform: `scaleX(${pct / 100})`,
            transition: 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </div>
    </div>
  );
}

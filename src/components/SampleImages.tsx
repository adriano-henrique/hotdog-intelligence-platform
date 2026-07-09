import { useState } from 'react';
import hotdogSample from '../assets/samples/hotdog.jpg';
import bagelSample from '../assets/samples/bagel.jpg';
import pizzaSample from '../assets/samples/pizza.jpg';

const SAMPLES = [
  { label: 'Hot dog', fileName: 'sample-hotdog.jpg', url: hotdogSample },
  { label: 'Bagel', fileName: 'sample-bagel.jpg', url: bagelSample },
  { label: 'Pizza', fileName: 'sample-pizza.jpg', url: pizzaSample },
];

interface SampleImagesProps {
  disabled: boolean;
  onSelectSample: (file: File) => void;
}

export default function SampleImages({ disabled, onSelectSample }: SampleImagesProps) {
  const [loadingLabel, setLoadingLabel] = useState<string | null>(null);

  const handleClick = async (sample: (typeof SAMPLES)[number]) => {
    if (disabled || loadingLabel) return;
    setLoadingLabel(sample.label);
    try {
      const response = await fetch(sample.url);
      const blob = await response.blob();
      const file = new File([blob], sample.fileName, { type: blob.type || 'image/jpeg' });
      onSelectSample(file);
    } finally {
      setLoadingLabel(null);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-neutral-500 dark:text-neutral-500">Try a sample:</span>
      {SAMPLES.map((sample) => (
        <button
          key={sample.label}
          type="button"
          disabled={disabled || loadingLabel !== null}
          onClick={() => handleClick(sample)}
          className="rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:border-accent-400 dark:hover:border-accent-700 hover:text-accent-700 dark:hover:text-accent-400 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/60 transition"
        >
          {loadingLabel === sample.label ? 'Loading…' : sample.label}
        </button>
      ))}
    </div>
  );
}

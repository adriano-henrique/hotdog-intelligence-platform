import { useCallback, useRef, useState } from 'react';
import { Upload } from 'lucide-react';

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15MB — guards against huge photos stalling decode on mobile

interface DropzoneProps {
  disabled: boolean;
  onFile: (file: File) => void;
}

export default function Dropzone({ disabled, onFile }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndEmit = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        setValidationError('Please upload an image file (JPG, PNG, WebP).');
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        setValidationError(
          `That image is ${(file.size / (1024 * 1024)).toFixed(1)}MB. Please upload something under 15MB.`,
        );
        return;
      }
      setValidationError(null);
      onFile(file);
    },
    [onFile],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      validateAndEmit(e.dataTransfer.files?.[0]);
    },
    [disabled, validateAndEmit],
  );

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-disabled={disabled}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`group flex min-h-44 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-8 text-center transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-50 dark:focus-visible:ring-offset-neutral-950
          ${disabled ? 'cursor-not-allowed opacity-60 border-neutral-200 dark:border-neutral-800' : ''}
          ${
            isDragging
              ? 'border-accent-500 bg-accent-50 dark:bg-accent-950/25'
              : 'border-neutral-300 bg-white/40 dark:border-accent-900/80 dark:bg-neutral-950/40 hover:border-accent-400 hover:bg-accent-50/40 dark:hover:border-accent-700 dark:hover:bg-accent-950/15'
          }`}
      >
        <div className="h-11 w-11 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center transition group-hover:scale-105 group-hover:bg-accent-100 dark:group-hover:bg-accent-950/60">
          <Upload size={20} strokeWidth={2} className="text-neutral-600 dark:text-neutral-400 dark:group-hover:text-accent-300" />
        </div>
        <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
          Drop an image here, or click to browse
        </div>
        <div className="text-xs text-neutral-500 dark:text-neutral-500">
          JPG, PNG, or WebP · processed entirely on-device, never uploaded
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          disabled={disabled}
          onChange={(e) => {
            validateAndEmit(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>
      {validationError && (
        <div className="mt-2 text-xs text-red-600 dark:text-red-400">{validationError}</div>
      )}
    </div>
  );
}

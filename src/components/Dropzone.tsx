import { useCallback, useRef, useState } from 'react';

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
          `That image is ${(file.size / (1024 * 1024)).toFixed(1)}MB — please upload something under 15MB.`,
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
        className={`flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-10 text-center transition cursor-pointer
          ${disabled ? 'cursor-not-allowed opacity-60 border-zinc-200 dark:border-zinc-800' : ''}
          ${
            isDragging
              ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/20'
              : 'border-zinc-300 dark:border-zinc-700 hover:border-amber-400 dark:hover:border-amber-700'
          }`}
      >
        <div className="h-12 w-12 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-2xl">
          📤
        </div>
        <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Drop an image here, or click to browse
        </div>
        <div className="text-xs text-zinc-500 dark:text-zinc-500">
          JPG, PNG, or WebP · processed entirely on-device, never uploaded
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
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

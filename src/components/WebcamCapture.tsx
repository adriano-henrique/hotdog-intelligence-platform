import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Video, VideoOff } from 'lucide-react';

interface WebcamCaptureProps {
  disabled: boolean;
  onCapture: (file: File) => void;
}

export default function WebcamCapture({ disabled, onCapture }: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  const startCamera = useCallback(async () => {
    if (disabled || isCameraOpen) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Webcam capture is not supported in this browser.');
      return;
    }

    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsCameraOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open the camera.');
      stopCamera();
    }
  }, [disabled, isCameraOpen, stopCamera]);

  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setError('Camera is not ready yet.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
      setError('Could not capture a frame from the camera.');
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) {
        setError('Could not capture a frame from the camera.');
        return;
      }
      const file = new File([blob], `webcam-${Date.now()}.jpg`, { type: 'image/jpeg' });
      onCapture(file);
    }, 'image/jpeg', 0.92);
  }, [onCapture]);

  return (
    <div className="rounded-lg border border-neutral-200 bg-white/50 p-4 dark:border-neutral-800 dark:bg-neutral-900/30">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
            Webcam quick check
          </div>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-500">
            Open your camera, capture one frame, classify it on-device.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {isCameraOpen ? (
            <>
              <button
                type="button"
                onClick={captureFrame}
                disabled={disabled}
                className="inline-flex items-center gap-1.5 rounded-md bg-accent-700 px-3 py-2 text-xs font-medium text-neutral-50 transition hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-accent-600 dark:hover:bg-accent-500"
              >
                <Camera size={14} strokeWidth={2} />
                Capture frame
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 px-3 py-2 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                <VideoOff size={14} strokeWidth={2} />
                Stop camera
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={startCamera}
              disabled={disabled}
              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 px-3 py-2 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <Video size={14} strokeWidth={2} />
              Use webcam
            </button>
          )}
        </div>
      </div>

      <video
        ref={videoRef}
        muted
        playsInline
        className={`mt-4 aspect-video w-full rounded-md bg-neutral-950 object-cover ${isCameraOpen ? 'block' : 'hidden'}`}
      />

      {error && <div className="mt-3 text-xs text-red-600 dark:text-red-400">{error}</div>}
    </div>
  );
}

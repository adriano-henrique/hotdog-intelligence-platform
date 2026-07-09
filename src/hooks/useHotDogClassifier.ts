import { useCallback, useEffect, useRef, useState } from 'react';
import * as mobilenet from '@tensorflow-models/mobilenet';
import '@tensorflow/tfjs';
import type { ClassificationResult, ClassifierState, Prediction } from '../types';

const THRESHOLD = 0.5;

function isHotdogClass(className: string): boolean {
  const s = className.toLowerCase();
  return s.includes('hotdog') || s.includes('hot dog');
}

export function useHotDogClassifier(): ClassifierState {
  const [status, setStatus] = useState<ClassifierState['status']>('idle');
  const [error, setError] = useState<string | null>(null);
  const modelRef = useRef<mobilenet.MobileNet | null>(null);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading-model');
    mobilenet
      .load({ version: 2, alpha: 1.0 })
      .then((model) => {
        if (cancelled) return;
        modelRef.current = model;
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load model');
        setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const classify = useCallback(async (file: File): Promise<ClassificationResult> => {
    const model = modelRef.current;
    if (!model) {
      throw new Error('Model is not loaded yet');
    }

    setStatus('classifying');
    try {
      const imageUrl = URL.createObjectURL(file);
      const img = new Image();
      img.src = imageUrl;
      await img.decode();

      const t0 = performance.now();
      const rawPredictions = (await model.classify(img, 5)) as Prediction[];
      const inferenceMs = performance.now() - t0;

      const hotdogPrediction = rawPredictions.find((p) => isHotdogClass(p.className));
      const topPrediction = rawPredictions[0];

      let verdict: ClassificationResult['verdict'];
      let confidence: number;
      if (
        hotdogPrediction &&
        (topPrediction === hotdogPrediction || hotdogPrediction.probability >= THRESHOLD)
      ) {
        verdict = 'HOT_DOG';
        confidence = hotdogPrediction.probability;
      } else {
        verdict = 'NOT_HOT_DOG';
        confidence = topPrediction.probability;
      }

      const result: ClassificationResult = {
        id: crypto.randomUUID(),
        fileName: file.name,
        imageUrl,
        verdict,
        confidence,
        rawPredictions,
        processedAt: Date.now(),
        inferenceMs,
      };

      setStatus('ready');
      return result;
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Classification failed');
      throw err;
    }
  }, []);

  return { status, error, classify };
}

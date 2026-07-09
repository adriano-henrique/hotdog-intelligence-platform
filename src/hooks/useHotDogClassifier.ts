import { useCallback, useEffect, useRef, useState } from 'react';
import * as mobilenet from '@tensorflow-models/mobilenet';
import '@tensorflow/tfjs';
import type { ClassificationResult, ClassifierState, Prediction } from '../types';

const THRESHOLD = 0.5;
const WEAK_SIGNAL_MIN = 0.35;
const WEAK_SIGNAL_MAX = 0.55;
const CLOSE_MARGIN = 0.1;

function isHotdogClass(className: string): boolean {
  const s = className.toLowerCase();
  return s.includes('hotdog') || s.includes('hot dog');
}

export function useHotDogClassifier(): ClassifierState {
  const [status, setStatus] = useState<ClassifierState['status']>('idle');
  const [error, setError] = useState<string | null>(null);
  const [modelReady, setModelReady] = useState(false);
  const modelRef = useRef<mobilenet.MobileNet | null>(null);
  const isProcessingRef = useRef(false);
  const loadGenerationRef = useRef(0);

  const loadModel = useCallback(() => {
    const generation = ++loadGenerationRef.current;
    setStatus('loading-model');
    setError(null);
    mobilenet
      .load({
        version: 2,
        alpha: 1.0,
        // Self-hosted (see public/models/) so classification never depends on a
        // third-party CDN being reachable — required for the air-gapped/offline claim.
        modelUrl: '/models/mobilenet_v2_100_224/model.json',
        inputRange: [0, 1],
      })
      .then((model) => {
        if (generation !== loadGenerationRef.current) return; // superseded/unmounted
        modelRef.current = model;
        setModelReady(true);
        setStatus('ready');
      })
      .catch((err) => {
        if (generation !== loadGenerationRef.current) return;
        setError(err instanceof Error ? err.message : 'Failed to load model');
        setStatus('error');
      });
  }, []);

  useEffect(() => {
    loadModel();
    return () => {
      // Invalidate any in-flight load so it can't call setState after unmount.
      loadGenerationRef.current++;
    };
  }, [loadModel]);

  const classify = useCallback(async (file: File): Promise<ClassificationResult> => {
    const model = modelRef.current;
    if (!model) {
      throw new Error('Model is not loaded yet');
    }
    if (isProcessingRef.current) {
      throw new Error('A classification is already in progress');
    }

    isProcessingRef.current = true;
    setStatus('classifying');
    let imageUrl: string | null = null;
    try {
      imageUrl = URL.createObjectURL(file);
      const img = new Image();
      img.src = imageUrl;
      await img.decode();

      const t0 = performance.now();
      const rawPredictions = (await model.classify(img, 5)) as Prediction[];
      const inferenceMs = performance.now() - t0;

      const hotdogPrediction = rawPredictions.find((p) => isHotdogClass(p.className));
      const topPrediction = rawPredictions[0];
      const secondPrediction = rawPredictions[1] as Prediction | undefined;

      const isWeakHotdogSignal =
        hotdogPrediction != null &&
        hotdogPrediction.probability >= WEAK_SIGNAL_MIN &&
        hotdogPrediction.probability <= WEAK_SIGNAL_MAX;
      const topTwoTooClose =
        secondPrediction != null &&
        Math.abs(topPrediction.probability - secondPrediction.probability) <= CLOSE_MARGIN;

      let verdict: ClassificationResult['verdict'];
      let confidence: number;
      if (isWeakHotdogSignal || topTwoTooClose) {
        verdict = 'INCONCLUSIVE';
        confidence = hotdogPrediction ? hotdogPrediction.probability : topPrediction.probability;
      } else if (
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
      if (imageUrl) URL.revokeObjectURL(imageUrl);
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Classification failed');
      throw err;
    } finally {
      isProcessingRef.current = false;
    }
  }, []);

  return { status, error, modelReady, classify, retryLoadModel: loadModel };
}

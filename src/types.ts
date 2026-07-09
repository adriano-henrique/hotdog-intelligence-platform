/** One raw MobileNet prediction. */
export interface Prediction {
  className: string;
  probability: number; // 0..1
}

/** The result of classifying one image. */
export interface ClassificationResult {
  id: string;                          // crypto.randomUUID()
  fileName: string;
  imageUrl: string;                    // object URL for preview
  verdict: 'HOT_DOG' | 'NOT_HOT_DOG' | 'INCONCLUSIVE';
  originalVerdict?: 'HOT_DOG' | 'NOT_HOT_DOG' | 'INCONCLUSIVE';
  manualReview?: {
    verdict: 'HOT_DOG' | 'NOT_HOT_DOG';
    reviewedAt: number;
  };
  confidence: number;                  // 0..1, certainty in the shown verdict
  rawPredictions: Prediction[];        // top-5, for the audit/details view
  processedAt: number;                 // Date.now()
  inferenceMs: number;                 // latency (used for enterprise metrics)
}

/** What the classifier hook exposes to the UI. */
export interface ClassifierState {
  status: 'idle' | 'loading-model' | 'ready' | 'classifying' | 'error';
  error: string | null;
  /** False only when the model itself has never successfully loaded. */
  modelReady: boolean;
  classify: (file: File) => Promise<ClassificationResult>;
  /** Re-attempt loading the model after a fatal load failure. */
  retryLoadModel: () => void;
}

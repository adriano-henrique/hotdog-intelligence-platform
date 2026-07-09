# Frankfurter Vision Enterprise™

Hot Dog / Not Hot Dog — [Jian Yang's](https://www.youtube.com/watch?v=vIci3C4JkL0) app, built as if it were
a serious enterprise SaaS product. Upload an image, get a definitive **HOT DOG** or **NOT HOT DOG** verdict
with a confidence score, in milliseconds, entirely in your browser.

**Live:** https://hotdog-intelligence-platform.vercel.app

## Architecture

There is no backend. There is no API key. There is no database. This is a static single-page app; the entire
"AI" runs client-side using **TensorFlow.js** + a pre-trained **MobileNet v2** classifier. The model weights
are **self-hosted** under `public/models/mobilenet_v2_100_224/` rather than fetched from a third-party CDN at
runtime — so classification has no external network dependency once the app itself has loaded, which is what
actually backs the "air-gapped ready" claim on the Compliance page. MobileNet is trained on ImageNet, which
happens to include a native `"hotdog, hot dog, red hot"` class — so no training, no fine-tuning, and no paid
vision API are involved. Inference cost is $0; hosting is a free static tier.

```
Browser
 ├─ upload image (File API, object URL — never touches a network request)
 ├─ mobilenet.load()      → loaded once on mount, cached for the session
 └─ model.classify(img)   → top-5 ImageNet predictions, in-memory only
        └─ verdict rule: HOT_DOG if "hotdog" is the #1 prediction,
           or present anywhere above a 0.5 probability threshold.
           Otherwise NOT_HOT_DOG, confidence = top prediction's probability.
```

Key files:
- `src/types.ts` — shared type contract (`Prediction`, `ClassificationResult`, `ClassifierState`)
- `src/hooks/useHotDogClassifier.ts` — loads the model once, exposes `classify(file)`
- `src/components/` — leaf UI: dropzone, webcam capture, sample images, KPI cards, verdict card +
  confidence gauge + raw-prediction audit view, history table, and compliance sections
- `src/App.tsx` — wires it all together, derives session KPIs from classification history

## The real differentiator

The headline feature isn't the joke — it's that **100% of inference happens on-device**. Images never leave
the browser, never hit a server, and are never stored anywhere. That's not a privacy *policy*, it's a
consequence of the architecture: there's no server to send them to, and (since the model is self-hosted) no
third-party CDN in the critical path either. Zero data egress, zero marginal inference cost, works air-gapped
after first load, and is friendly to GDPR/HIPAA-style constraints because there's simply no transmission of
image data to attest to.

## Running locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build to dist/
npm run preview  # serve the production build locally
```

No environment variables, no API keys, no setup beyond `npm install`.

## Tradeoffs / honest limitations

- **MobileNet v2 is a general-purpose 1000-class ImageNet classifier**, not a hot-dog-specific model. It gets
  bagels, burritos, and French loaves wrong sometimes — this is the actual joke from the show, not a bug, and
  the raw top-5 predictions are always visible in the audit view so the classifier stays honest about its
  confidence.
- **First classification is slower** (~500-900ms) while the ~14MB self-hosted model downloads and warms up;
  subsequent classifications are fast since the model is cached in memory for the session. If the model fails
  to load (offline, blocked request), the dashboard shows a **Retry** action rather than getting stuck — a
  fatal model-load error is tracked separately from a one-off failed classification, which resets itself on
  the next successful upload.
- **Session-only history**, capped at the last 30 classifications (older entries' object URLs are explicitly
  revoked so a long session doesn't leak memory). There's no database, so the audit log and KPIs reset on page
  reload — export to CSV if you want to keep a record.
- **15MB upload limit** in the dropzone, to avoid stalling image decode on lower-end mobile devices with very
  large photos.
- **Bundle size.** TensorFlow.js + MobileNet push the JS bundle over Vite's 500KB warning threshold. Splitting
  the model load behind a dynamic `import()` would trim initial parse time, but wasn't necessary to hit the
  ~2 hour build budget for this project.

## Stack

Vite + React + TypeScript + Tailwind CSS v4 (via `@tailwindcss/vite`) + `@tensorflow/tfjs` +
`@tensorflow-models/mobilenet`, deployed on Vercel with GitHub integration.

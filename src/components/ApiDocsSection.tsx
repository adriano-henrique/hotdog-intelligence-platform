const SNIPPET = `import { HotDogClient } from "@frankfurter-vision/sdk";

const client = new HotDogClient({ runtime: "on-device" });

const result = await client.classify(imageFile);
// { verdict: "HOT_DOG", confidence: 0.99, latencyMs: 42 }`;

export default function ApiDocsSection() {
  return (
    <section id="api" className="scroll-mt-20 flex flex-col gap-4">
      <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Integrate our API &amp; SDK</h2>
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
          Ship the same on-device classifier inside your own product. No API keys, no rate limits, no server
          round-trip — the SDK just wraps the local model.
        </p>
        <pre className="rounded-md bg-zinc-950 text-zinc-100 text-xs p-4 overflow-x-auto font-mono">
          <code>{SNIPPET}</code>
        </pre>
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-500">
          Illustrative SDK — this dashboard itself is the reference implementation (see the GitHub repo linked in
          the README).
        </p>
      </div>
    </section>
  );
}

const SNIPPET = `import { HotDogClient } from "@frankfurter-vision/sdk";

const client = new HotDogClient({ runtime: "on-device" });

const result = await client.classify(imageFile);
// { verdict: "HOT_DOG", confidence: 0.99, latencyMs: 42 }`;

export default function ApiDocsSection() {
  return (
    <section id="api" className="scroll-mt-20 max-w-3xl flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">Integrate our API &amp; SDK</h2>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Ship the same on-device classifier inside your own product. No API keys, no rate limits, no server
        round-trip. The SDK just wraps the local model.
      </p>
      <pre className="rounded-md bg-neutral-950 text-neutral-100 text-xs p-4 overflow-x-auto font-mono">
        <code>{SNIPPET}</code>
      </pre>
      <p className="text-xs text-neutral-500 dark:text-neutral-500">
        Illustrative SDK. This dashboard itself is the reference implementation (see the GitHub repo linked in
        the README).
      </p>
    </section>
  );
}

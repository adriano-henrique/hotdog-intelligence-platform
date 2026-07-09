const BADGES = [
  { label: 'Zero Data Egress', detail: 'Images never leave the browser — by architecture, not policy.' },
  { label: 'GDPR-Friendly*', detail: 'No personal data is transmitted, stored, or processed off-device.' },
  { label: 'HIPAA-Friendly*', detail: 'No PHI ever crosses a network boundary during inference.' },
  {
    label: 'Air-Gapped Ready',
    detail:
      'Model weights are self-hosted on this origin, not fetched from a third-party CDN — once cached, classification works fully offline.',
  },
];

export default function ComplianceSection() {
  return (
    <section id="compliance" className="scroll-mt-20 flex flex-col gap-4">
      <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Compliance</h2>
      <div className="grid md:grid-cols-2 gap-4">
        {BADGES.map((b) => (
          <div
            key={b.label}
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-3 py-1 text-xs font-mono text-emerald-700 dark:text-emerald-400">
              ✓ {b.label}
            </div>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{b.detail}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-zinc-500 dark:text-zinc-500">
        *Frankfurter Vision Enterprise™ does not undergo formal HIPAA/GDPR certification audits. Claims describe
        the technical architecture (on-device inference, no network transmission of image data), not a legal
        attestation. Consult your own counsel before deploying to production hot dogs.
      </p>
    </section>
  );
}

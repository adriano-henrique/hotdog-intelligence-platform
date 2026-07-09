import { CircleCheck } from 'lucide-react';

const BADGES = [
  { label: 'Zero Data Egress', detail: 'Images never leave the browser, by architecture, not policy.' },
  { label: 'GDPR-Friendly*', detail: 'No personal data is transmitted, stored, or processed off-device.' },
  { label: 'HIPAA-Friendly*', detail: 'No PHI ever crosses a network boundary during inference.' },
  {
    label: 'Air-Gapped Ready',
    detail:
      'Model weights are self-hosted on this origin, not fetched from a third-party CDN. Once cached, classification works fully offline.',
  },
];

export default function ComplianceSection() {
  return (
    <section id="compliance" className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">Compliance</h1>
      <p className="text-sm text-neutral-600 dark:text-neutral-400 -mt-2">
        Tongue-in-cheek branding, technically accurate claims. Here is exactly what each one means.
      </p>
      <ul className="flex flex-col divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
        {BADGES.map((b) => (
          <li key={b.label} className="flex items-start gap-3 py-4">
            <CircleCheck
              size={18}
              strokeWidth={2}
              className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
            />
            <div>
              <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{b.label}</div>
              <p className="mt-0.5 text-sm text-neutral-600 dark:text-neutral-400">{b.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs text-neutral-500 dark:text-neutral-500">
        *Frankfurter Vision Enterprise™ does not undergo formal HIPAA/GDPR certification audits. Claims describe
        the technical architecture (on-device inference, no network transmission of image data), not a legal
        attestation. Consult your own counsel before deploying to production hot dogs.
      </p>
    </section>
  );
}

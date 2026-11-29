'use client';

import { useFormStatus } from 'react-dom';
import { btnPrimary } from '@/components/ui';

export function CaseSaveControls({
  editing,
  confirmation,
}: {
  editing: boolean;
  confirmation?: string;
}) {
  const { pending } = useFormStatus();

  return <div id="case-save-status" className="grid scroll-mt-20 gap-2">
    <button className={btnPrimary} type="submit" disabled={pending}>
      {pending ? 'Saving…' : editing ? 'Save changes' : 'Create case'}
    </button>
    <div role="status">
      {!pending && confirmation && (
        <p className="rounded-md border border-rule bg-tint p-3 text-sm font-semibold text-ink">
          {confirmation}
        </p>
      )}
    </div>
  </div>;
}

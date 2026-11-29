"use client";

import { useActionState, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import type { PurgeState } from "@/admin/actions";

/** Archive (soft delete) and permanent delete with typed confirmation (Prompt 2.3). */
export function DangerZone({
  archive,
  purge,
  canArchive,
  canPurge,
  isArchived,
}: {
  archive: (() => Promise<void>) | null;
  purge: ((prev: PurgeState, fd: FormData) => Promise<PurgeState>) | null;
  canArchive: boolean;
  canPurge: boolean;
  isArchived: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const archiveForm = useRef<HTMLFormElement>(null);
  const [purgeState, purgeAction, purging] = useActionState<PurgeState, FormData>(
    purge ?? (async () => ({})),
    {},
  );
  if (!canArchive && !canPurge) return null;
  return (
    <section aria-labelledby="danger" className="space-y-4 rounded-xl border border-red-200 bg-white p-6">
      <h2 id="danger" className="text-lg font-semibold text-red-800">
        Remove
      </h2>
      {canArchive && archive && !isArchived && (
        <form ref={archiveForm} action={archive}>
          <p className="text-sm text-muted">
            Archiving hides this item from the website. It can be restored by saving it again.
          </p>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="mt-2 rounded-full border border-amber-500 px-4 py-2 text-sm font-medium text-amber-900 hover:bg-amber-50"
          >
            Archive
          </button>
          <ConfirmDialog
            open={confirming}
            title="Archive this item?"
            confirmLabel="Archive"
            danger
            onCancel={() => setConfirming(false)}
            onConfirm={() => archiveForm.current?.requestSubmit()}
          >
            It will no longer appear on the public website.
          </ConfirmDialog>
        </form>
      )}
      {canPurge && purge && (
        <form action={purgeAction} className="space-y-2">
          <p className="text-sm text-muted">
            Permanent delete cannot be undone. Type <strong>DELETE</strong> to confirm.
          </p>
          <label htmlFor="confirm" className="sr-only">
            Type DELETE to confirm
          </label>
          <input
            id="confirm"
            name="confirm"
            autoComplete="off"
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
          />
          <button
            type="submit"
            disabled={purging}
            className="ml-2 rounded-full bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
          >
            Delete permanently
          </button>
          {purgeState.error && (
            <p role="alert" className="text-sm font-medium text-red-700">
              {purgeState.error}
            </p>
          )}
        </form>
      )}
    </section>
  );
}

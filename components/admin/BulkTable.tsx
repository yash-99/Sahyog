"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export interface BulkRow {
  id: string;
  cells: ReactNode[];
}

/**
 * List table with row selection and bulk publish / unpublish / archive behind a confirmation step (FR-110).
 */
export function BulkTable({
  headers,
  rows,
  editBase,
  action,
  canPublish,
  canArchive,
  hasStatus,
}: {
  headers: string[];
  rows: BulkRow[];
  editBase: string;
  action: (formData: FormData) => void;
  canPublish: boolean;
  canArchive: boolean;
  hasStatus: boolean;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, setPending] = useState<null | "publish" | "unpublish" | "archive">(null);
  const formRef = useRef<HTMLFormElement>(null);
  const opRef = useRef<HTMLInputElement>(null);
  const bulk = hasStatus && (canPublish || canArchive);
  const allChecked = rows.length > 0 && selected.length === rows.length;
  const labels = { publish: "Publish", unpublish: "Unpublish", archive: "Archive" } as const;

  return (
    <form ref={formRef} action={action}>
      <input ref={opRef} type="hidden" name="op" value={pending ?? ""} />
      {selected.map((id) => (
        <input key={id} type="hidden" name="ids" value={id} />
      ))}
      {bulk && (
        <div className="mb-3 flex flex-wrap items-center gap-2" aria-live="polite">
          <span className="text-sm text-muted">{selected.length} selected</span>
          {canPublish && (
            <>
              <button
                type="button"
                disabled={!selected.length}
                onClick={() => setPending("publish")}
                className="rounded-full bg-primary-700 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40"
              >
                Publish
              </button>
              <button
                type="button"
                disabled={!selected.length}
                onClick={() => setPending("unpublish")}
                className="rounded-full border border-gray-300 px-3 py-1.5 text-sm font-medium disabled:opacity-40"
              >
                Unpublish
              </button>
            </>
          )}
          {canArchive && (
            <button
              type="button"
              disabled={!selected.length}
              onClick={() => setPending("archive")}
              className="rounded-full border border-amber-400 px-3 py-1.5 text-sm font-medium text-amber-900 disabled:opacity-40"
            >
              Archive
            </button>
          )}
        </div>
      )}
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-100">
        <table className="min-w-full divide-y divide-gray-100 text-sm">
          <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-muted">
            <tr>
              {bulk && (
                <th scope="col" className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all rows"
                    checked={allChecked}
                    onChange={(e) => setSelected(e.target.checked ? rows.map((r) => r.id) : [])}
                  />
                </th>
              )}
              {headers.map((h) => (
                <th key={h} scope="col" className="px-4 py-3">
                  {h}
                </th>
              ))}
              <th scope="col" className="px-4 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.length === 0 && (
              <tr>
                <td colSpan={headers.length + 2} className="px-4 py-10 text-center text-muted">
                  Nothing found.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                {bulk && (
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Select row ${typeof r.cells[0] === "string" ? r.cells[0] : r.id}`}
                      checked={selected.includes(r.id)}
                      onChange={(e) =>
                        setSelected((s) => (e.target.checked ? [...s, r.id] : s.filter((x) => x !== r.id)))
                      }
                    />
                  </td>
                )}
                {r.cells.map((c, i) => (
                  <td key={i} className="px-4 py-3 align-top">
                    {c}
                  </td>
                ))}
                <td className="px-4 py-3 text-right">
                  <Link href={`${editBase}/${r.id}`} className="font-medium text-primary-700 hover:underline">
                    Edit<span className="sr-only"> {typeof r.cells[0] === "string" ? r.cells[0] : ""}</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmDialog
        open={pending !== null}
        title={
          pending ? `${labels[pending]} ${selected.length} item${selected.length === 1 ? "" : "s"}?` : ""
        }
        confirmLabel={pending ? labels[pending] : "Confirm"}
        danger={pending === "archive"}
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (opRef.current && pending) opRef.current.value = pending;
          formRef.current?.requestSubmit();
        }}
      >
        {pending === "publish" &&
          "Selected items will become visible on the public website. Items with images missing alt text are skipped."}
        {pending === "unpublish" &&
          "Selected items will be removed from the public website and saved as drafts."}
        {pending === "archive" &&
          "Selected items will be hidden from the website and moved to the archive. A Super Admin can delete them permanently."}
      </ConfirmDialog>
    </form>
  );
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { authorize } from "@/lib/session";
import { writeAudit } from "@/lib/audit";

const schema = z.object({
  status: z.enum(["NEW", "IN_REVIEW", "CLOSED"]),
  internalNote: z
    .string()
    .trim()
    .max(2000)
    .transform((v) => v || null),
});

/** Change status and add an internal note (Prompt 4.2). */
export async function updateSubmission(id: string, formData: FormData) {
  const user = await authorize("update", "submission");
  if (!user) redirect(`/admin/submissions/${id}?error=permission`);
  const parsed = schema.safeParse({
    status: formData.get("status"),
    internalNote: formData.get("internalNote") ?? "",
  });
  if (!parsed.success) redirect(`/admin/submissions/${id}?error=invalid`);
  const before = await db.formSubmission.findUnique({
    where: { id },
    select: { status: true, internalNote: true },
  });
  if (!before) redirect("/admin/submissions");
  await db.formSubmission.update({ where: { id }, data: parsed.data });
  await writeAudit({
    user,
    action: "UPDATE",
    entityType: "submission",
    entityId: id,
    entityLabel: `Submission #${id.slice(-8).toUpperCase()}`,
    changes: {
      status: { from: before.status, to: parsed.data.status },
      internalNote: before.internalNote === parsed.data.internalNote ? undefined : { from: "…", to: "…" },
    },
  });
  revalidatePath("/admin/submissions");
  redirect(`/admin/submissions/${id}?saved=1`);
}

import "server-only";
import { createToken, TTL } from "@/lib/signing";

/** Short-lived signed link for a submission attachment (Prompt 4.2): valid 5 minutes, admin session also required. */
export function attachmentUrl(submissionId: string): string {
  const token = createToken("attachment", { id: submissionId }, TTL.fileDownload);
  return `/api/files/submission/${submissionId}?token=${encodeURIComponent(token)}`;
}

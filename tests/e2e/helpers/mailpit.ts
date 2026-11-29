/** Reads the local Mailpit inbox (http://localhost:8025). Local development only. */
const MAILPIT = process.env.MAILPIT_URL ?? "http://localhost:8025";

interface MailSummary {
  ID: string;
  Subject: string;
  To: { Address: string }[];
}

export async function findMessage(
  to: string,
  subjectIncludes: string,
  timeoutMs = 10_000,
): Promise<MailSummary & { Text: string }> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const res = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}&limit=20`);
    const data = (await res.json()) as { messages: MailSummary[] };
    const hit = data.messages.find((m) => m.Subject.includes(subjectIncludes));
    if (hit) {
      const full = (await (await fetch(`${MAILPIT}/api/v1/message/${hit.ID}`)).json()) as { Text: string };
      return { ...hit, Text: full.Text };
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`No email to ${to} with subject containing "${subjectIncludes}"`);
}

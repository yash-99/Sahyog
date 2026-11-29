import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/lib/db";
import { createToken } from "@/lib/signing";
import { resetTestDb } from "./helpers";

const sent: { to: string; subject: string; text: string; headers?: Record<string, string> }[] = [];
vi.mock("@/lib/email", () => ({
  sendMail: vi.fn(async (m: (typeof sent)[number]) => {
    sent.push(m);
    return true;
  }),
  escapeHtml: (s: string) => s,
}));
const nl = await import("@/lib/newsletter");

const tokenFrom = (text: string, path: string) =>
  decodeURIComponent(
    new URL(text.match(new RegExp(`https?://\\S+${path}\\?token=\\S+`))![0]).searchParams.get("token")!,
  );

describe("newsletter double opt-in (FR-086, Prompt 4.4)", () => {
  beforeEach(async () => {
    await resetTestDb();
    sent.length = 0;
  });

  it("full path: subscribe -> PENDING -> confirm -> CONFIRMED with consent timestamp -> unsubscribe", async () => {
    await nl.subscribe("reader@example.org", "consent text");
    let sub = await db.subscriber.findUnique({ where: { email: "reader@example.org" } });
    expect(sub?.status).toBe("PENDING");
    expect(sent).toHaveLength(1);
    expect(sent[0].text).toMatch(/Unsubscribe: /); // every email has an unsubscribe link
    expect(sent[0].headers?.["List-Unsubscribe"]).toBeDefined();

    expect(await nl.confirmSubscription(tokenFrom(sent[0].text, "/api/newsletter/confirm"))).toBe(
      "confirmed",
    );
    sub = await db.subscriber.findUnique({ where: { email: "reader@example.org" } });
    expect(sub?.status).toBe("CONFIRMED");
    expect(sub?.consentAt).not.toBeNull();

    expect(await nl.unsubscribe(tokenFrom(sent[0].text, "/api/newsletter/unsubscribe"))).toBe(true);
    sub = await db.subscriber.findUnique({ where: { email: "reader@example.org" } });
    expect(sub?.status).toBe("UNSUBSCRIBED");
  });

  it("rejects an expired confirmation link (48 hours)", async () => {
    await nl.subscribe("late@example.org", "c");
    const token = createToken(
      "newsletter-confirm",
      { email: "late@example.org" },
      48 * 3600 * 1000,
      Date.now() - 49 * 3600 * 1000,
    );
    expect(await nl.confirmSubscription(token)).toBe("expired");
    expect((await db.subscriber.findUnique({ where: { email: "late@example.org" } }))?.status).toBe(
      "PENDING",
    );
  });

  it("never sends marketing email to PENDING or UNSUBSCRIBED subscribers", async () => {
    await db.subscriber.createMany({
      data: [
        { email: "pending@example.org", status: "PENDING", consentText: "c" },
        { email: "gone@example.org", status: "UNSUBSCRIBED", consentText: "c" },
        { email: "yes@example.org", status: "CONFIRMED", consentText: "c", consentAt: new Date() },
      ],
    });
    expect(await nl.getMarketingRecipients()).toEqual(["yes@example.org"]);
    const res = await nl.sendNewsletter("Hello", "Body", "<p>Body</p>");
    expect(res).toEqual({ recipients: 1, sent: 1 });
    expect(sent.map((s) => s.to)).toEqual(["yes@example.org"]);
    expect(sent[0].text).toMatch(/Unsubscribe: /);
  });

  it("does not reveal or change an already confirmed subscription", async () => {
    await db.subscriber.create({
      data: { email: "c@example.org", status: "CONFIRMED", consentText: "c", consentAt: new Date() },
    });
    expect(await nl.subscribe("c@example.org", "c")).toBe("already_confirmed");
    expect(sent).toHaveLength(0);
  });
});

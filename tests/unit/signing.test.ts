import { describe, expect, it } from "vitest";
import { createToken, HOUR, TTL, verifyToken } from "@/lib/signing";

describe("signed tokens", () => {
  it("verifies a valid token and returns its data", () => {
    const t = createToken("preview", { r: "pages", id: "abc" }, TTL.preview);
    const res = verifyToken<{ r: string; id: string }>(t, "preview");
    expect(res.ok && res.data.id).toBe("abc");
  });

  it("rejects an expired preview link after 24 hours (Prompt 3.1)", () => {
    const issued = Date.now();
    const t = createToken("preview", { id: "x" }, TTL.preview, issued);
    expect(verifyToken(t, "preview", issued + 23 * HOUR).ok).toBe(true);
    const res = verifyToken(t, "preview", issued + 24 * HOUR + 1);
    expect(res).toEqual({ ok: false, reason: "expired" });
  });

  it("rejects tampered payloads and wrong purposes", () => {
    const t = createToken("unsubscribe", { email: "a@example.org" }, null);
    const [body, sig] = t.split(".");
    const forged = Buffer.from(
      JSON.stringify({ email: "b@example.org", p: "unsubscribe", exp: null }),
    ).toString("base64url");
    expect(verifyToken(`${forged}.${sig}`, "unsubscribe").ok).toBe(false);
    expect(verifyToken(`${body}.${sig}`, "confirm")).toEqual({ ok: false, reason: "purpose" });
    expect(verifyToken("garbage", "unsubscribe").ok).toBe(false);
    expect(verifyToken(null, "unsubscribe").ok).toBe(false);
  });
});

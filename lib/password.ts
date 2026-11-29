import "server-only";
import { hash, verify } from "@node-rs/argon2";

/**
 * Password hashing with Argon2id (BRD 10.5). SECURITY: human review required.
 * Parameters follow OWASP's minimum recommendation (19 MiB memory, 2 iterations, 1 lane).
 */
const OPTIONS = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

export const PASSWORD_MIN_LENGTH = 12;

export function hashPassword(password: string): Promise<string> {
  return hash(password, OPTIONS);
}

export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}

/** A fixed hash used to keep timing similar when the email does not exist. */
let dummyHash: Promise<string> | null = null;
export function getDummyHash() {
  dummyHash ??= hash("not-a-real-password-for-timing-only", OPTIONS);
  return dummyHash;
}

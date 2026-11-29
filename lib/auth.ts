import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { checkCredentials } from "@/lib/auth-login";
import { ipFromHeaders } from "@/lib/request";

/**
 * Auth.js configuration (FR-100, Prompt 2.2). SECURITY: human review required.
 * - Credentials provider (email + password, Argon2id hashes).
 * - JWT session cookie (HttpOnly, SameSite=Lax, Secure on HTTPS), 8-hour lifetime.
 * - The role in the token is only a hint for the UI; every admin page and action re-reads the user from the
 *   database (lib/session.ts), so role changes and deactivation take effect immediately.
 * - TODO(FR-100): optional two-factor authentication. See docs/todo-2fa.md.
 */
class RateLimited extends CredentialsSignin {
  code = "rate_limited";
}

export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: SESSION_MAX_AGE_SECONDS },
  pages: { signIn: "/admin/login", error: "/admin/login" },
  providers: [
    Credentials({
      credentials: { email: { label: "Email" }, password: { label: "Password", type: "password" } },
      async authorize(credentials, request) {
        const ip = ipFromHeaders(request.headers);
        const result = await checkCredentials(credentials, ip);
        if (!result.ok) {
          if (result.reason === "rate_limited") throw new RateLimited();
          return null;
        }
        return result.user;
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (token.uid) session.user.id = token.uid;
      if (token.role) session.user.role = token.role;
      return session;
    },
  },
});

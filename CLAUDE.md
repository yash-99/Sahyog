# Project rules

- Stack: Next.js 16 (App Router), TypeScript (strict mode), Tailwind CSS 4, PostgreSQL, Prisma 7, Auth.js v5.
- Requirements source: `docs/BRD_NGO_Dynamic_Website.md` (the BRD). Build guide: `docs/Claude_Code_Prompts_NGO_Website.md`.
  Reference requirement IDs (for example FR-060) in code comments where relevant.
- Organisation facts (name, address, phone, email, programmes, impact numbers, partners, photos) come from
  `docs/ShayogDetails.pdf` and live in `content/` (seed data). Do not invent organisation facts; mark gaps as placeholders.
- Everything runs locally: Docker Postgres, SeaweedFS (S3 API) and Mailpit. No cloud services, no deploys.
- Never `git commit` or `git push`. The owner commits.
- Never hardcode secrets. All keys come from environment variables. Maintain `.env.example` with placeholder values only. Never commit `.env`.
- Validate all user input with Zod on the server, and escape output.
- Every form and state-changing endpoint needs CSRF protection and rate limiting.
- Write tests for every critical flow: forms, login, and content publishing.
- Keep components small and reusable. Put shared UI in `components/ui`.
- Use Indian number formatting for currency (₹ with lakh/crore grouping where relevant) via `lib/format.ts`.
- Do not copy content or branding from any external website.
- Before finishing a task, run `npm run lint`, `npm run typecheck`, and `npm test`, and fix any failures.
- Summarize what changed and list any open questions at the end of each task.
- Next.js 16 differs from older versions: read `node_modules/next/dist/docs/` before using unfamiliar APIs.
  `middleware.ts` is now `proxy.ts`; route `params`/`searchParams` are Promises; Cache Components is disabled (see docs/DECISIONS.md).

# Interview Accelerator

A voice-first, AI-powered interview preparation product. This repository currently implements **Phase 1** of the architecture: the Next.js product shell, input workflow, PostgreSQL/Prisma model, typed API foundations, reusable UI, and honest pre-AI states.

## What is implemented

- Landing page and dashboard with JD/resume paste or file-selection interfaces.
- Role Analysis, Candidate Analysis, Job Fit, Interview, Results, and Preparation Plan routes with intentional empty/loading/error states.
- No fabricated analysis, scores, questions, feedback, or interview behaviour. AI and speech ports are explicit Phase 2 contracts.
- Prisma PostgreSQL schema and an initial SQL migration for documents, analyses, sessions, turns, answers, evaluations, reports, and recommendations.
- Typed API foundation: health check, job-profile creation/listing, and JD/resume document creation.
- Environment validation and a `.env.example` file.

## Local setup

1. Copy `.env.example` to `.env.local` and set `DATABASE_URL` to PostgreSQL.
2. Apply the initial migration with `node node_modules/prisma/build/index.js migrate deploy`.
3. For local API testing without Supabase, set `ALLOW_LOCAL_DEV_USER=true`. This switch is guarded against production use.
4. Run `npm run dev` and open `http://localhost:3000`.

## Validation commands

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the product architecture, Phase 2 AI plan, data model rationale, and interview-state design.

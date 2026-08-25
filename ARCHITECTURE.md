# Interview Accelerator — Product Architecture & Implementation Plan

## 1. Product definition

Interview Accelerator is a candidate-facing, AI-powered practice environment. A candidate supplies a target job description (JD) and resume; the product turns them into a role-fit analysis, a three-stage adaptive spoken interview, and a concrete readiness report. The key product promise is not a generic question bank: every question, probe, score, and preparation recommendation is grounded in the specific JD, candidate evidence, and interview transcript.

The prototype should optimize for a polished, reliable **voice-first** interview. Video is additive and must never make the core flow less dependable.

## 2. Requirements extracted from the assignment

### Mandatory functional requirements

#### Inputs and analysis

- Accept a JD by pasted text **or** file upload.
- Accept a resume by pasted text **or** file upload.
- Extract document text and analyse the JD for: role/title, responsibilities, required and preferred skills, technical and behavioural competencies, experience expectations, keywords, concepts, and qualifications/requirements.
- Present that role analysis in a clear dashboard.
- Analyse the resume against the JD for candidate skills, relevant experience/projects/achievements, strengths, missing skills, weak areas, claims needing validation, and preparation areas.
- Calculate and explain a simple Job Fit assessment (including strong, partial, and missing/weak matches).

#### Personalised adaptive interview

- Generate a personalised interview from the JD, resume, and Job Fit analysis.
- Run all three levels: **Screening**, **Competency**, and **Deep-Dive**.
- Screening evaluates resume, motivation, basic understanding, role fit, communication, experience, and career goals.
- Competency progressively evaluates job-specific knowledge, technical understanding, problem solving, experience/projects, behavioural competencies, decision-making, and practical application.
- Deep-Dive asks probes, challenges vague or weak answers, verifies resume claims, tests technical depth/reasoning, asks why/how/counter-questions, introduces realistic scenarios, identifies inconsistencies, and adapts to the immediately previous answer.
- Do not use a fixed, predetermined question list. Preserve and use JD, resume, questions/topics already covered, answers, claimed evidence, strengths, weaknesses, and difficulty throughout the session.
- Adapt difficulty: escalate to edge cases/scenarios after strong answers; clarify and test fundamentals after struggling answers.

#### Voice interview

- Support the complete spoken loop: interviewer speaks a generated question → candidate speaks → speech-to-text transcribes → AI evaluates → next dynamic question is generated → text-to-speech speaks it.
- Include speech-to-text, text-to-speech, candidate voice responses, AI-generated questions, and dynamic follow-ups.
- Provide an interview view with interviewer, current question, voice input, visible transcript, level indicator, and progress.

#### Evaluation and report

- Produce an overall score after the interview.
- Produce scores at least for Role Fit, Technical Knowledge, Problem Solving, Communication, Confidence, Depth of Understanding, and Behavioural Fit. Add role-specific competencies when appropriate.
- For important questions, display the question, candidate answer, assessment, specific strengths, specific improvements, and an ideal answer direction.
- Identify concrete strengths and weaknesses.
- Produce prioritised preparation gaps with what specifically to study/practise.
- Produce an Interview Readiness assessment: Not Ready, Needs Preparation, Interview Ready, or Strong Candidate, based on JD alignment, competency scores, and interview performance.
- Provide a clean functional web UI: dashboard/input, role analysis, candidate analysis/job fit, interview, and result views.

#### Delivery requirements

- Deploy a live application.
- Provide a GitHub repository, README, demo video covering the end-to-end journey, and a brief explanation of architecture, LLM approach, voice implementation, dynamic questioning, evaluation methodology, and key decisions.

### Bonus / highly preferred requirements

- Video interview: camera preview, candidate video response, and an interviewer presence.
- Communication telemetry: response duration, long pauses, filler words, speaking pace, and communication patterns. These must be advisory, and not facial/emotion detection or the primary score.
- AI-generated personalised preparation plan.
- Interview history, improvement/progress tracking, and comparison across interviews.
- Multiple job profiles.
- Industry-specific modes and configurable interviewer personalities.
- Coding/technical-question mode.
- Follow-up sessions based on previous performance.
- Real-time transcription.
- Question-difficulty adjustment (also necessary for the stated adaptive-interview requirement; expose it as a differentiating feature).
- Recruiter dashboard.
- Resume improvement suggestions.
- Job-specific study resources.
- Shareable interview reports.

## 3. Architecture decisions

### Recommended stack

| Layer | Choice | Why |
| --- | --- | --- |
| Web app | Next.js 15+ (App Router), TypeScript, Tailwind CSS, shadcn/ui | Fast cohesive product build, accessible UI primitives, server routes, and easy Vercel deployment. |
| Client state | TanStack Query + lightweight Zustand interview store | Cached API state plus predictable low-latency interview UI state. |
| API / orchestration | Next.js route handlers with a service layer; Zod contracts | One deployable TypeScript application while keeping domain logic independent of HTTP. |
| Background work | Trigger.dev (or Inngest) | Document parsing, analysis, final-report generation, retryable jobs, and status polling without request timeouts. |
| Primary data | Supabase PostgreSQL + Prisma | Relational integrity, JSONB for versioned AI artifacts, Row-Level Security, managed backups, and deploy simplicity. |
| Files | Supabase Storage private bucket | Private, signed resume/JD upload and extracted-text retention. |
| Authentication | Supabase Auth (email magic link + Google OAuth) | Secure production-ready auth with PostgreSQL RLS; anonymous demo mode may be added with server-created guest accounts. |
| LLM | OpenAI Responses API with structured JSON outputs; `gpt-4.1-mini` for extraction/evaluation and `gpt-4.1` for final synthesis if budget permits | Reliable schema-constrained artifacts, tool-friendly multi-turn reasoning, and separate quality/cost tiers. Provider adapter keeps Gemini/Claude possible. |
| Speech-to-text | OpenAI `gpt-4o-transcribe` through a server endpoint | Strong transcription without exposing keys; retain time segments if available. |
| Text-to-speech | OpenAI `gpt-4o-mini-tts`, returned as streamed audio | Natural interviewer voice, low client complexity. Browser SpeechSynthesis is a no-key fallback. |
| Audio capture | Browser MediaRecorder + Web Audio API | Broad support, explicit record/stop/retry, WAV/WebM upload, and optional local metrics. |
| Optional live voice | OpenAI Realtime API + WebRTC, behind a feature flag | Later enhancement for streaming turn-taking; the recorded-turn loop is the reliable MVP. |
| Observability | Sentry + structured server logs + OpenAI request IDs | Diagnose failed analysis, audio, and AI generation safely. |
| Deployment | Vercel (web/API) + Supabase + Trigger.dev | Minimal operations and independent managed services. |

### Logical component architecture

```text
Browser (Next.js)
  ├─ onboarding / analysis / interview / report screens
  ├─ MediaRecorder + playback queue + optional camera preview
  └─ authenticated API requests
                 │
Next.js API + domain services
  ├─ Auth and ownership checks
  ├─ Upload/document extraction service
  ├─ Analysis service (JD → RoleProfile, Resume + JD → CandidateFit)
  ├─ Interview Orchestrator (state machine + LLM prompts + guardrails)
  ├─ Speech service (STT/TTS)
  └─ Evaluation/report service
       │             │              │
 PostgreSQL/RLS   Storage      Background jobs
       │             │              │
       └────── LLM / STT / TTS provider adapters ──────┘
```

### UX and page architecture

1. **Landing / Dashboard:** clear four-step progress; paste/upload cards for JD and resume; file type/size guidance; sample data option for evaluators.
2. **Analysis workspace:** tabs or a guided two-column flow: Role Analysis, Candidate Analysis, Job Fit. Surface evidence chips that link a requirement to relevant resume evidence or a gap. Let the user correct extracted text before analysis.
3. **Interview lobby:** selected role, estimated time (e.g. 12–15 minutes), microphone check, chosen voice, privacy reminder, and explicit start action.
4. **Interview room:** calm interviewer panel, speaking animation/audio state, current question plus transcript, elapsed time, stage/progress indicator, recording waveform, pause/end/redo controls. Text input is an accessible fallback, not a replacement for voice.
5. **Report:** readiness headline, score/radar or bars, priority preparation plan, question feedback accordion, strengths/weaknesses, and restart/share/export actions.

## 4. AI architecture and quality controls

### Canonical structured artifacts

LLM calls must return schema-validated JSON, never UI-facing freeform text. Persist an immutable versioned artifact for each stage:

- `RoleProfile`: normalised skills (canonical name, category, required/preferred, importance), responsibilities, competencies, experience/qualification expectations, keywords, concepts, and evidence excerpts.
- `CandidateProfile`: skills, experiences, projects, achievements, claims to probe, and resume evidence excerpts.
- `FitAnalysis`: match matrix, weights, evidence, gaps, risks, preparation areas, score, and a human-readable explanation.
- `QuestionPlan`: question, target competency, target JD requirement/claim, level, difficulty, intent, expected coverage, rubric, and follow-up triggers.
- `AnswerEvaluation`: answer quality dimensions, evidence cited, missing coverage, ambiguity/unsupported-claim flags, score, feedback, and recommended next action.
- `FinalReport`: aggregated scores, confidence/caveats, question feedback, strengths/weaknesses, prioritised gaps, preparation plan, and readiness label.

Zod validates every provider response; one repair attempt is allowed. On persistent failure, mark the job/action retryable and display a useful recoverable UI state rather than inventing incomplete analysis.

### Context strategy

Use a compact, deterministic **Interview Context Packet** on each turn rather than appending the entire raw chat:

- role profile and weighted JD requirements;
- candidate profile, fit gaps, and resume claims;
- interview state: level, target competency, difficulty, remaining time/question budget;
- previous two full Q&A turns plus summarised session memory;
- discussed topic IDs and coverage map (prevents repetition);
- open claims, weaknesses, strengths, contradictions, and last evaluation.

Raw documents and full transcripts remain in the database. The packet is assembled server-side under a token budget; retrieval selects relevant evidence excerpts by competency/topic. This makes questions grounded and keeps provider cost/latency stable.

### Prompting roles

- **Analyst:** extract factual, quoted evidence from JD/resume; explicitly distinguish absence of evidence from a deficiency.
- **Interviewer:** choose one next intent and generate one concise, natural question using the context packet and stage rules. It cannot score the answer it has not received.
- **Evaluator:** score only the completed answer against the question rubric and supplied evidence; return an evidence-based evaluation and a recommended follow-up action.
- **Report writer:** synthesise stored analyses/evaluations only; no new unsupported candidate facts.

Temperature stays low for extraction/evaluation and moderate for interviewer naturalness. Prompts prohibit sensitive trait inferences and clarify this is practice feedback—not an automated employment decision.

## 5. Document and voice processing

### Documents

1. Client validates file type and size, uploads to a private signed URL, and creates a `Document` record.
2. A background extraction job handles PDF/DOCX/TXT; scans/OCR are an optional later capability. It stores extracted text, page metadata, parse status, and errors.
3. The candidate can review/edit extracted text. Analysis begins only from approved text, ensuring correction and reproducibility.
4. Analysis job produces RoleProfile, CandidateProfile, and FitAnalysis. The UI polls/subscribes to job status.

Supported MVP uploads: PDF, DOCX, TXT. Reject password-protected/empty files with specific recovery instructions. Use text-size limits and redaction-aware logs; documents are private and deletable by their owner.

### Voice turn lifecycle

1. The browser requests the next question; server persists it and returns text plus a signed/streamed TTS audio URL.
2. The client plays question audio and shows text. Start recording only after playback ends, with an accessible manual start option.
3. Candidate records a single answer. Upload the audio blob directly to private storage using a signed URL, then call `transcribe`.
4. Server sends audio to STT, persists transcript and permitted metadata (duration, optional words/timestamps), and returns editable transcript. Candidate confirms/submits it.
5. `submit-answer` atomically stores the answer, evaluates it, updates session memory/state, creates the next question, and queues TTS. UI polls the response or uses Server-Sent Events for completion.

For reliability, keep answer recording turn-based in MVP. Detect unavailable microphone, permission denial, upload/transcription failure, and TTS autoplay blocks; always offer retry, text entry, and replay. Never silently score an unconfirmed poor transcript.

## 6. Database schema

All tables include `id UUID`, `created_at`, and `updated_at` unless noted. User-owned rows have `user_id` and PostgreSQL RLS ensures `auth.uid() = user_id` (or ownership through the parent record). UUIDs are non-sequential public IDs.

| Table | Key fields | Purpose |
| --- | --- | --- |
| `profiles` | `id` (FK auth user), `display_name`, `onboarding_complete` | Candidate profile. |
| `job_profiles` | `user_id`, `name`, `status`, `role_title`, `role_profile JSONB`, `role_profile_version` | One target job/JD and its analysed role artifact. |
| `documents` | `user_id`, `job_profile_id`, `kind` (`JD`/`RESUME`), `source` (`PASTE`/`UPLOAD`), `storage_path`, `file_name`, `mime_type`, `raw_text`, `approved_text`, `parse_status`, `parse_error` | Original input and reviewed extracted text. |
| `candidate_profiles` | `user_id`, `job_profile_id`, `resume_document_id`, `profile JSONB`, `profile_version` | Resume-derived structured candidate artifact per job profile. |
| `fit_analyses` | `user_id`, `job_profile_id`, `candidate_profile_id`, `score`, `match_level`, `analysis JSONB`, `model`, `prompt_version` | Job-fit score, evidence matrix, gaps, and reproducibility data. |
| `analysis_jobs` | `user_id`, `job_profile_id`, `kind`, `status`, `attempts`, `error_code`, `started_at`, `completed_at` | Async extraction/analysis/report job status. |
| `interview_sessions` | `user_id`, `job_profile_id`, `fit_analysis_id`, `status`, `current_level`, `state`, `difficulty`, `turn_index`, `context_summary`, `coverage JSONB`, `started_at`, `ended_at` | Durable interview state and compact memory. |
| `interview_turns` | `session_id`, `sequence`, `level`, `question`, `question_plan JSONB`, `question_audio_path`, `status`, `asked_at` | One generated interviewer question, intent/rubric, and delivery state. |
| `answers` | `turn_id` (unique), `transcript`, `audio_path`, `duration_ms`, `word_timestamps JSONB`, `transcript_status`, `submitted_at` | Candidate's confirmed response and optional voice artifacts. |
| `turn_evaluations` | `turn_id` (unique), `overall_score`, `dimension_scores JSONB`, `evaluation JSONB`, `follow_up_action`, `model`, `prompt_version` | Auditable per-turn scoring, feedback, and adaptive decision. |
| `interview_reports` | `session_id` (unique), `overall_score`, `readiness`, `report JSONB`, `generated_at` | Final report snapshot. |
| `study_recommendations` | `report_id`, `priority`, `topic`, `why`, `actions JSONB`, `resources JSONB` | Preparation plan, initially LLM generated; external links only when curated/verified. |
| `share_links` (bonus) | `report_id`, `token_hash`, `expires_at`, `revoked_at` | Revocable report sharing. |

Indexes: `(user_id, created_at DESC)` on user-owned lists; `documents(job_profile_id, kind)`; unique `interview_turns(session_id, sequence)`; `interview_turns(session_id, status)`; `answers(turn_id)`; and GIN indexes on the few JSONB fields queried for reporting. Audio/document storage keys must be scoped as `user_id/job_profile_id/...`, with storage policies matching database ownership.

## 7. API contract

All endpoints require authentication except health and optional demo provisioning. APIs return typed JSON envelopes (`data`, optional `meta`) and errors (`code`, `message`, `requestId`). Server checks ownership for every ID.

### Profile, inputs, and analysis

| Method / path | Purpose |
| --- | --- |
| `GET /api/me` | Current user/profile. |
| `GET, POST /api/job-profiles` | List/create job profiles. |
| `GET, PATCH, DELETE /api/job-profiles/:id` | Read/rename/delete one job profile. |
| `POST /api/job-profiles/:id/documents/upload-url` | Validate input and issue signed direct-upload URL. |
| `POST /api/job-profiles/:id/documents` | Create pasted document or finalize an uploaded document. |
| `GET, PATCH /api/documents/:id` | Read/review/correct approved extracted text. |
| `POST /api/documents/:id/extract` | Queue document extraction. |
| `POST /api/job-profiles/:id/analyse` | Queue role/resume/fit analysis after validation. |
| `GET /api/job-profiles/:id/analysis` | Return RoleProfile, CandidateProfile, FitAnalysis, and statuses. |
| `GET /api/jobs/:id` | Poll extraction/analysis/report progress and errors. |

### Interview and speech

| Method / path | Purpose |
| --- | --- |
| `POST /api/job-profiles/:id/interviews` | Create session from a completed fit analysis and generate first question. |
| `GET /api/interviews/:id` | Hydrate durable session state, current turn, progress, and transcript history. |
| `POST /api/interviews/:id/start` | Transition lobby to active and request/mark first question delivered. |
| `POST /api/interviews/:id/next-question` | Recover/retry generation of the legal next question only. |
| `POST /api/interview-turns/:id/question-audio` | Generate/stream cached TTS for a question. |
| `POST /api/interview-turns/:id/answer-upload-url` | Issue signed URL for one answer audio blob. |
| `POST /api/interview-turns/:id/transcribe` | Transcribe stored audio and return editable transcript. |
| `POST /api/interview-turns/:id/answers` | Submit confirmed transcript/audio, evaluate it, update state, and create next turn or complete session. Idempotency key required. |
| `POST /api/interviews/:id/pause`, `POST /api/interviews/:id/resume`, `POST /api/interviews/:id/end` | Explicit session controls. |
| `GET /api/interviews/:id/events` | Optional SSE stream for evaluation/TTS job updates. |

### Results and history

| Method / path | Purpose |
| --- | --- |
| `POST /api/interviews/:id/report` | Queue/generate final report for a completed or explicitly ended interview. |
| `GET /api/interviews/:id/report` | Retrieve final report. |
| `GET /api/interviews` | Interview history and high-level scores. |
| `POST /api/reports/:id/share-links` (bonus) | Create a revocable expiring share link. |

Validate payloads with Zod, rate-limit expensive endpoints per user, and use idempotency for every mutation that creates a question, answer, or provider request. Never call LLM/STT/TTS providers directly from the browser.

## 8. Interview state machines

### Shared session states

```text
DRAFT → READY → LOBBY → ACTIVE → {PAUSED ↔ ACTIVE} → COMPLETING → COMPLETED → REPORTED
                                 └──────────────────→ ENDED_EARLY → COMPLETING
Any non-terminal state → FAILED_RECOVERABLE → previous safe state / retry
```

The server is authoritative. A turn is only advanced after a confirmed answer has an evaluation. `turn_index`, unique sequence constraint, and idempotency key prevent double-clicks from producing two different next questions.

### Turn states

```text
PLANNED → GENERATED → SPEAKING → AWAITING_ANSWER → TRANSCRIBING → AWAITING_CONFIRMATION
→ EVALUATING → EVALUATED → NEXT_PLANNED | SESSION_COMPLETING
```

Text fallback enters `AWAITING_CONFIRMATION` directly. Transcription errors return to `AWAITING_ANSWER`; evaluation errors retry from the persisted submitted answer, never ask the candidate to record again.

### Screening (Level 1)

**Goal:** establish credible candidate story, motivation, relevant evidence, and baseline communication/fundamentals.

```text
SCREENING_OPEN
 → choose highest-signal resume project/experience relevant to a core JD requirement
 → establish ownership and outcome
 → motivation / role-fit probe
 → one foundational technical or behavioural probe
 → SCREENING_GATE
      strong: promote open claim + increase base difficulty for Competency
      mixed: record gaps + select targeted Competency foundations
      weak: record gap + ensure a simpler foundation check in Competency
 → COMPETENCY_OPEN
```

Target: 3–4 questions, with at least one question grounded in a resume evidence item. Do not exhaust all technical topics here.

### Competency (Level 2)

**Goal:** obtain broad, role-relevant evidence across weighted requirements while testing practical application and behaviour.

```text
COMPETENCY_OPEN
 → select the highest-weight uncovered JD competency
 → personalised experience/project/application question
 → evaluate coverage, clarity, correctness, reasoning, and evidence
 → route
      strong & complete: harder adjacent competency / scenario
      strong but shallow: one depth probe
      vague or inconsistent: clarification / claim verification probe
      weak: fundamental check, then record preparation gap and move on
 → coverage threshold or question budget reached
 → DEEP_DIVE_SELECT
```

Target: 4–6 questions. A topic coverage ledger prevents repeatedly probing the same skill solely because it is easy to discuss.

### Deep-Dive (Level 3)

**Goal:** simulate a demanding interviewer through a coherent chain of technical or behavioural reasoning.

```text
DEEP_DIVE_SELECT
 → choose highest-risk/highest-value open claim or weak critical requirement
 → ask contextual scenario / measurement / trade-off question
 → evaluate answer against rubric
 → route
      unsupported claim: request evidence / ownership / measurement
      vague answer: ask precise why/how question
      technically incomplete: test an assumption, failure mode, or alternative
      strong answer: introduce constraint, edge case, counterfactual, or trade-off
      contradiction: neutrally reconcile with earlier answer
 → depth reached, diminishing value, or budget reached
 → SESSION_COMPLETING
```

Target: 3–5 questions, including at least one multi-turn follow-up chain. Deep-Dive completion depends on evidence depth, not a fixed script.

## 9. Dynamic follow-up question logic

Every submitted answer produces an `AnswerEvaluation` with a `follow_up_action` selected from `DEEPEN`, `CLARIFY`, `VERIFY_CLAIM`, `CHALLENGE_ASSUMPTION`, `TEST_FUNDAMENTALS`, `RECONCILE_CONTRADICTION`, or `MOVE_TOPIC`.

The interview policy uses this deterministic priority order:

1. Resolve critical contradictions or unsupported high-impact resume claims.
2. If an answer fails a required rubric criterion, clarify/test the missing criterion.
3. If correct but shallow, deepen the same thread with why/how/measurement/trade-off.
4. If strong and complete, raise difficulty via a constraint, edge case, alternative, or realistic scenario.
5. If weak on a crucial competency, test the prerequisite once, record a gap, then preserve time for other requirements.
6. If the thread is sufficiently evidenced or has reached a two-follow-up cap, move to the highest-weight uncovered competency.

Question generation receives: prior question and answer, answer evaluation, desired action, target requirement/claim, level/difficulty, topic coverage, and a concise candidate/JD evidence packet. It must return the question **and** machine-readable justification (`depends_on_turn_id`, `target`, `intent`, `difficulty`, rubric). Persisting this link makes adaptive behaviour demonstrable in the UI and demo video.

Guardrails: exactly one question per turn; no invented resume facts; no duplicate intent/topic unless it is an explicit follow-up; avoid protected/sensitive personal topics; concise spoken wording; enforce a maximum follow-up-chain length; acknowledge answer content naturally without revealing hidden scoring.

## 10. Scoring and evaluation methodology

### Job Fit (pre-interview)

Build a requirements matrix from the JD. Each requirement has a category and importance: critical required (weight 3), required (2), preferred (1), plus experience/qualification and behavioural categories. Match resume evidence as `strong=1.0`, `partial=0.5`, `not evidenced=0`. A claim is not treated as verified fact—its confidence is lower until discussed.

```text
Job Fit = round(100 × Σ(requirement weight × match strength) / Σ(requirement weight))
```

Display category subscores and evidence/gaps, rather than presenting an opaque percentage. Suggested labels: `0–44 Limited Match`, `45–64 Developing Match`, `65–79 Good Match`, `80–100 Strong Match`.

### Per-answer evaluation

Each question has a stored rubric with 3–5 observable criteria, weighted for that question. The evaluator rates each criterion `0–4` and returns evidence from the candidate's actual answer. Score dimensions:

- **Technical Knowledge:** factual correctness and vocabulary/concepts appropriate to the role.
- **Problem Solving:** structured reasoning, constraints, trade-offs, and validation.
- **Depth of Understanding:** explains why/how, measurement, edge cases, limitations, and alternatives.
- **Communication:** directness, structure, clarity, and examples; derived primarily from transcript content.
- **Role Fit:** relevance to the JD and credible ownership of applicable experience.
- **Behavioural Fit:** concrete STAR evidence, collaboration, judgment, learning, and accountability.
- **Confidence:** response ownership, decisiveness calibrated with uncertainty, and ability to justify choices. It must not infer personality, emotion, facial expression, accent, or demographic traits. Voice telemetry can be a separate coaching signal only.

### Overall report score and readiness

Normalise category evidence scores to 0–100 and weight only relevant categories. Default prototype blend:

```text
Interview Performance = 0.22 Technical + 0.18 Problem Solving + 0.16 Depth
                      + 0.14 Communication + 0.12 Role Fit
                      + 0.10 Behavioural + 0.08 Confidence

Overall Readiness Score = round(0.35 × Job Fit + 0.65 × Interview Performance)
```

Rules modify the label: a serious gap in any critical required JD skill caps the result at `Needs Preparation`; a score cannot be `Strong Candidate` without sufficient evidence coverage across core requirements. Suggested readiness bands: `0–44 Not Ready`, `45–64 Needs Preparation`, `65–79 Interview Ready`, `80–100 Strong Candidate`.

The report includes score confidence/coverage (for example, “6 of 8 critical competencies sampled”), avoiding false precision after a short session. Preparation priorities use `(JD importance × weakness severity × evidence confidence)` and prescribe specific topics/actions; feedback always names the missing evidence, e.g. baseline, metric, decision rationale, trade-off, or outcome.

## 11. Folder structure

```text
interview-accelerator/
├── ARCHITECTURE.md
├── README.md
├── package.json
├── next.config.ts
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── public/
│   └── demo-assets/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (app)/dashboard/
│   │   ├── (app)/job-profiles/[jobProfileId]/analysis/
│   │   ├── (app)/interviews/[sessionId]/
│   │   ├── (app)/interviews/[sessionId]/report/
│   │   ├── api/
│   │   │   ├── job-profiles/
│   │   │   ├── documents/
│   │   │   ├── interviews/
│   │   │   ├── interview-turns/
│   │   │   ├── reports/
│   │   │   └── jobs/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── onboarding/
│   │   ├── analysis/
│   │   ├── interview/
│   │   └── reports/
│   ├── features/
│   │   ├── documents/
│   │   ├── role-analysis/
│   │   ├── candidate-analysis/
│   │   ├── job-fit/
│   │   ├── interview/
│   │   └── reporting/
│   ├── server/
│   │   ├── services/
│   │   │   ├── document-service.ts
│   │   │   ├── analysis-service.ts
│   │   │   ├── interview-orchestrator.ts
│   │   │   ├── evaluation-service.ts
│   │   │   └── report-service.ts
│   │   ├── ai/
│   │   │   ├── provider.ts
│   │   │   ├── prompts/
│   │   │   ├── schemas/
│   │   │   ├── context-packet.ts
│   │   │   └── interview-policy.ts
│   │   ├── speech/
│   │   │   ├── stt-provider.ts
│   │   │   └── tts-provider.ts
│   │   ├── db/
│   │   ├── auth/
│   │   ├── jobs/
│   │   └── observability/
│   ├── hooks/
│   ├── lib/
│   ├── types/
│   └── test/
│       ├── fixtures/
│       ├── unit/
│       ├── integration/
│       └── e2e/
├── supabase/
│   ├── migrations/
│   └── storage-policies.sql
└── docs/
    ├── demo-script.md
    ├── prompt-versioning.md
    └── deployment.md
```

`features/` contains user-facing feature logic; `server/services/` owns application workflows; `server/ai/` contains provider-neutral contracts and testable interview policy; route handlers remain thin adapters. Keep prompts versioned and tests use saved fixture artifacts, not live LLM calls.

## 12. Implementation plan (no implementation in this document)

### Phase 1 — foundation and input flow

Create the Next.js, Supabase, Prisma, authentication, storage/RLS, validation, error handling, design system, and dashboard foundations. Build paste/upload, extraction, document review, and analysis-job lifecycle. Seed one realistic sample JD/resume for evaluator-friendly demo mode.

### Phase 2 — personalised analysis

Implement schema-first LLM extraction, RoleProfile/CandidateProfile/FitAnalysis persistence, role/candidate analysis UI, evidence-based job fit, and recovery states. Add tests against representative engineering/internship documents.

### Phase 3 — voice-first interview MVP

Implement the durable state machine, context packet, question planner, answer evaluation, audio recording/upload, STT, TTS, transcript confirmation, and interview room. Verify microphone denial, transcription retry, page refresh/resume, and text fallback.

### Phase 4 — reports and quality

Implement aggregate scoring, readiness rules, actionable question feedback, preparation plan, report UI, history, logging, rate limits, and end-to-end test flow. Record a demo with visible evidence that a Deep-Dive follow-up refers to the prior answer.

### Phase 5 — differentiators

Add real-time transcription, advisory speech metrics, interview history/progress, shareable reports, video preview, or Realtime/WebRTC only after the core recorded-turn voice loop is stable. Build video as an independent enhancement; its failure must not interrupt a voice interview.

## 13. Deployment, security, and acceptance checks

- Deploy web/API to Vercel; use managed Supabase Postgres/Storage/Auth and Trigger.dev background workers. Configure production/staging projects and environment-specific keys.
- Required secrets: `DATABASE_URL`, Supabase URL/anon/service keys, OpenAI API key, background-job key, and Sentry DSN. Keep all provider secrets server-only.
- Make uploads private, signed, user-scoped, size-limited, virus-scanned if the hosting platform supports it, and configurable for deletion/retention. Do not log raw resumes/transcripts or provider keys.
- Add consent for recording and clear delete-data control. Keep AI feedback educational and explicitly avoid using it as a hiring decision.
- Required verification: unit tests for fit/scoring/policy; integration tests for API authorization and state transitions; Playwright end-to-end test for paste → analyse → spoken/text-fallback answer → dynamic follow-up → report; manual mobile and microphone/TTS checks.
- The acceptance demo must prove each mandatory criterion, especially: source-grounded JD/resume analysis, all three levels, a prior-answer-dependent Deep-Dive question, working STT/TTS, score breakdown, question-level feedback, gaps, and readiness.

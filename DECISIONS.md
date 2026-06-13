# Architectural Decisions - Meeting Intelligence Service

This document registers the key architectural choices made during the design and implementation of the Meeting Intelligence Service.

## 1. Next.js 16 App Router & Node Runtime

* **Decision**: We adopted the Next.js App Router using the standard Node.js server environment for API endpoints.
* **Rationale**: The Next.js App Router provides simple, file-based routing and TypeScript support out of the box. We opted for the Node.js runtime for API route handlers (rather than Edge) to support Node-native libraries such as `bcryptjs` and `@google/genai` without polyfill complications.

## 2. Centralized Route Handler Wrapper (`api-wrapper.ts`)

* **Decision**: Route handlers are wrapped in a central function `handleApiRoute`.
* **Rationale**: 
  - Standardizes the response body into the unified API format (`{ success: true, data: ... }` / `{ success: false, error: ... }`) and appends the `traceId` header to every response.
  - Acts as a central catch-all for validation errors (`ZodError`), database violations (`PrismaClientKnownRequestError`), and unauthorized sessions, preventing raw server stack traces from leaking to clients.
  - Simplifies authentication inside the same process rather than using separate route interceptors.

## 3. Light Edge Middleware for Request Tracing (`middleware.ts`)

* **Decision**: Edge middleware is used strictly for generating and propagating `x-trace-id` headers.
* **Rationale**: Next.js Edge Middleware intercepts requests before they hit any route handler. By generating a trace UUID in middleware using the standard Web Crypto API, we ensure all requests—whether they succeed, fail, or crash—propagate the same `traceId` through request headers to the API handoff, and return it in the HTTP response headers.

## 4. Background Cron Job Integration via `instrumentation.ts`

* **Decision**: The hourly background cron scheduler is registered in `src/instrumentation.ts`.
* **Rationale**: 
  - Instrumentation hooks execute once when the Next.js server starts up. This allows the application to boot background tasks autonomously inside the web container without requiring a separate service container or external cron utility.
  - By checking `process.env.NEXT_RUNTIME === 'nodejs'` and checking a static variable, we safeguard against double-registration in dev hot-reloads and Edge runtimes.
  - In addition, the scheduler engine is fully decoupled in `src/services/cron-scheduler.ts`, so it can easily be called by a standalone Node script (`node src/cron.ts`) if deploying in a multi-container Kubernetes/Docker setup.

## 5. Unified Team Telegram Notifications

* **Decision**: Notifications are sent to a centralized channel/chat specified in environment variables (`TELEGRAM_CHAT_ID`).
* **Rationale**: The requested schema specifies user attributes (id, name, email, passwordHash, createdAt) but does not record chat credentials. A centralized group/channel notification is standard for collaborative team project alerts, while user-assignee handles are output directly in the message payload.

## 6. Grounded Mock AI Engine Fallback

* **Decision**: A rule-based local parser is implemented to run when `GEMINI_API_KEY` and `OPENAI_API_KEY` are absent.
* **Rationale**: This guarantees a zero-config, out-of-the-box local development workflow. Instead of throwing API key missing errors, the mock engine scans the actual transcript segments for keywords and synthesizes grounded decisions, summary text, and action items complete with correct timestamp citations matching the input. This validates all grounding and formatting schemas locally.

# Meeting Intelligence Service

A production-grade, citation-grounded Meeting Intelligence Service built with **Next.js 16 (App Router)**, **TypeScript**, **PostgreSQL**, **Prisma ORM**, **Zod**, and **Gemini/OpenAI**.

This service processes meeting transcripts, automatically extracts tasks and decisions, secures operations with JWT authentication, verifies all insights with strict timestamp grounding (no hallucination citations), and sends hourly overdue notifications via Telegram.

---

## Features

- **JWT Authentication**: Secure endpoints using HTTP cookies or `Authorization: Bearer <token>` headers.
- **Transcript Segmentation**: Relational data model connecting Meetings to segmented dialogues containing speakers, text, and timestamps.
- **Citation-Grounded AI Analysis**: Automatically summarizes discussions, maps decisions, and resolves action items citing precise transcript timestamps (e.g. `{"timestamp": "01:25"}`).
- **Automatic Task Propagation**: AI-extracted action items are directly saved as `PENDING` database records to be managed.
- **Hourly Cron Scheduler**: Integrated background runner executing hourly checks to find overdue tasks, sending Telegram channel alert alerts.
- **Request Tracing (traceId)**: Edge middleware intercepting all API requests, generating request traces, logging details, and appending tracing IDs in responses.
- **Interactive OpenAPI Documentation**: Rendered Swagger UI natively exposed at `/api/docs`.
- **System Metrics & Evaluation**: Standard `/health` check and candidates' metadata evaluation hook `/api/evaluation`.
- **Full Docker Support**: Production multi-stage `Dockerfile` and `docker-compose.yml` for PostgreSQL and rate limiting databases.

---

## Directory Structure

```
├── prisma/
│   └── schema.prisma        # Database schema (PostgreSQL)
├── src/
│   ├── app/
│   │   ├── api/             # API routes
│   │   │   ├── action-items/# Action Item endpoints & Overdue check
│   │   │   ├── auth/        # Signup, Login, Profile endpoints
│   │   │   ├── docs/        # Swagger UI route
│   │   │   ├── evaluation/  # Evaluation metadata endpoint
│   │   │   └── meetings/    # Meetings & AI Analysis endpoints
│   │   ├── health/          # Health check endpoint
│   │   └── layout.tsx & page.tsx
│   ├── lib/
│   │   ├── api-wrapper.ts   # Centralized error mapping, traceId, and response formatter
│   │   ├── auth.ts          # JWT and Password Hashing helpers
│   │   ├── logger.ts        # Structured JSON logger
│   │   ├── openapi.ts       # Swagger OpenAPI 3.0 specification details
│   │   └── prisma.ts        # Prisma Client singleton
│   ├── services/
│   │   ├── ai-service.ts    # Gemini/OpenAI interfaces & grounded mock engine
│   │   ├── cron-scheduler.ts# node-cron scheduler logic
│   │   └── telegram-service.ts# Telegram notification service
│   ├── __tests__/           # Vitest test suite
│   ├── middleware.ts        # Trace ID injection Edge middleware
│   └── instrumentation.ts   # Next.js server startup hook
├── Dockerfile               # Production multi-stage build configuration
├── docker-compose.yml       # Dev/Prod local orchestration setup
├── vitest.config.ts         # Vitest TypeScript aliases config
├── DECISIONS.md             # Key engineering architectural decisions
├── AI_APPROACH.md           # Grounding prompt engineering & fallback guides
├── TESTING.md               # Testing framework guide & coverage
├── CHANGELOG.md             # Release history logs
└── CHECKLIST.md             # Requirements compliance matrix
```

---

## Getting Started

### 1. Environment Configuration
Create a `.env` file in the root directory:

```env
# Database configuration
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/meeting_intel?schema=public"

# Auth configuration
JWT_SECRET="generate-a-secure-random-key-in-production"

# AI configurations (Provide at least one, or leave blank to fallback to local mock testing)
GEMINI_API_KEY="your-gemini-api-key"
OPENAI_API_KEY="your-openai-api-key"

# External Integrations (Telegram configuration)
TELEGRAM_BOT_TOKEN="your-telegram-bot-token"
TELEGRAM_CHAT_ID="your-telegram-channel-or-group-chat-id"

# Custom Cron Pattern (Optional, defaults to hourly '0 * * * *')
CRON_PATTERN="0 * * * *"
```

### 2. Database Migration & Client Generation
Bootstrap the PostgreSQL schema using Prisma:

```bash
# Push schema migrations to database
npx prisma db push

# Generate client
npx prisma generate
```

### 3. Run Locally

```bash
# Run the development server
npm run dev

# Run Vitest test suite
npm run test

# Build and optimize for production
npm run build

# Start the production build server
npm run start
```

---

## Docker Support

Run the entire stack (Next.js Application, PostgreSQL Database) locally inside Docker:

```bash
# Start all services
docker-compose up --build -d

# Stop services
docker-compose down
```

The web server will boot on `http://localhost:3000`. Database tables will migrate and push automatically if configurations are healthy.

---

## API Summary Matrix

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| **GET** | `/health` | Server status checks | No |
| **GET** | `/api/docs` | Swagger interactive OpenAPI UI | No |
| **GET** | `/api/evaluation` | Candidate metadata and feature logs | No |
| **POST** | `/api/auth/signup` | Creates User and signs JWT token | No |
| **POST** | `/api/auth/login` | Logins User and signs JWT token | No |
| **GET** | `/api/auth/me` | Fetch authenticated profile details | **Yes** |
| **POST** | `/api/meetings` | Create meeting with transcript segments | **Yes** |
| **GET** | `/api/meetings` | Paginated list of user's meetings | **Yes** |
| **GET** | `/api/meetings/:id` | Fetch meeting by ID with segments | **Yes** |
| **POST** | `/api/meetings/:id/analyze`| Runs AI summary, citations, saves action items | **Yes** |
| **POST** | `/api/action-items` | Manually insert a meeting task | **Yes** |
| **PATCH**| `/api/action-items/:id/status`| Mark status (PENDING / IN_PROGRESS / COMPLETED) | **Yes** |
| **GET** | `/api/action-items` | Filtered list of user's tasks | **Yes** |
| **GET** | `/api/action-items/overdue`| List tasks with status!=COMPLETED and past due | **Yes** |

---

## Unified Responses

### Success
```json
{
  "traceId": "91a8ad6d-96e0-47b2-9a57-010e98059089",
  "success": true,
  "data": {
    "status": "UP"
  }
}
```

### Error
```json
{
  "traceId": "c4d05e26-f7fb-41c3-bbcb-b23ca13876be",
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "email: Invalid email format"
  }
}
```

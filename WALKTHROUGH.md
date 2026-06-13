# Meeting Intelligence Service - Walkthrough Guide

This document outlines the architecture, API flow, and step-by-step demonstration instructions for the Meeting Intelligence Service.

---

## 1. Project Overview

The **Meeting Intelligence Service** is a production-ready system designed to process meeting transcripts, extract key decisions and summaries, automatically propagate action items into a trackable task manager, and schedule hourly cron checkers to alert team channels about overdue items via the Telegram Bot API.

---

## 2. Architecture & Request Flow

The service follows a clean, decoupled layers architecture inside Next.js 16 (App Router):

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Middleware as Edge Middleware
    participant APIWrapper as Centralized API Wrapper
    participant Handler as Route Handler
    participant Database as SQLite Database
    participant AI as AIService (Gemini / Mock)
    participant Telegram as Telegram Bot API

    Client->>Middleware: Send API Request (e.g. POST /api/meetings)
    Note over Middleware: Checks for x-trace-id header.<br/>Generates UUID if absent.
    Middleware->>APIWrapper: Forward Request with Trace Header
    Note over APIWrapper: Resolves JWT auth from Cookie/Bearer header.<br/>Logs request start (timestamp, traceId, method, path).
    APIWrapper->>Handler: Invoke Route Handler Context
    
    alt Database Operations
        Handler->>Database: Query Prisma Client
        Database-->>Handler: Return Rows
    end

    alt AI Analysis
        Handler->>AI: analyzeMeetingTranscript()
        AI-->>Handler: Return Structured JSON with Citations
        Handler->>Database: Save Action Items as PENDING
    end

    Handler-->>APIWrapper: Return NextResponse
    Note over APIWrapper: Logs response (status code, duration).<br/>Formats standard JSON wrapper.
    APIWrapper-->>Client: Send Unified API JSON Response
```

---

## 3. Demo Walkthrough Steps

Follow these steps to demonstrate the application end-to-end. You can automate this entire sequence by running the pre-built verification script:
```bash
npx tsx src/verify-endpoints.ts
```

### Step 1: Health & Docs Verification
1. Access the Public Health Check at `GET /health`. It should return a `200 OK` with `{"status":"UP"}`.
2. Access the OpenAPI Swagger Documentation UI at `GET /api/docs`. The page will load the complete interactive Swagger UI.

### Step 2: Signup & Authentication
1. Perform a `POST /api/auth/signup` to register a new user:
   - Provide a `name`, `email`, and `password`.
   - The response returns a JWT `token` and sets an HttpOnly cookie.
2. Verify the profile by calling `GET /api/auth/me`. It will return the authenticated user's metadata.

### Step 3: Meeting Ingestion
1. Post a meeting with raw transcript text and an array of transcript segments (speaker, text, timestamp) using `POST /api/meetings`:
   - Enforce authentication via the Bearer token or cookie.
   - The meeting and segments will write to the database in a single transaction.

### Step 4: Grounded AI Analysis & Citation Generation
1. Trigger the AI analysis by calling `POST /api/meetings/:id/analyze`:
   - The system calls the Gemini/OpenAI wrapper (or local mock fallback).
   - Returns a structured report containing a **Summary**, **Decisions**, and **Action Items**.
   - **Grounding Citations**: Every single decision and action item contains a citation array referencing the exact timestamp (e.g. `[{"timestamp": "01:00"}]`) where the dialogue occurred.
   - **Persistence**: Extracted action items are automatically saved in the database as `PENDING` tasks.

### Step 5: Action Item & Overdue Tracking
1. Retrieve the tasks using `GET /api/action-items` (supports filtering by `status`, `assignee`, or `meetingId`).
2. Mark the status of one action item as `IN_PROGRESS` via `PATCH /api/action-items/:id/status`.
3. Create a simulated task due in the past using `POST /api/action-items` with a past `dueDate`.
4. Call `GET /api/action-items/overdue`. The system will detect and return the simulated task because it is not completed and the deadline is in the past.

### Step 6: Scheduled Reminders Execution
1. Trigger the hourly cron reminder runner manually or wait for the scheduler to trigger it.
2. The cron queries the database, formats a Telegram notification markdown, dispatches it to the Telegram Bot API, and writes a log to the `ReminderHistory` table with the status of the notification (`SUCCESS` or `FAILED`).

---

## 4. Example Responses

### AI Analysis Output with Grounded Citations
```json
{
  "traceId": "3f6abcab-d934-4d74-8a8e-904c1805f12e",
  "success": true,
  "data": {
    "summary": {
      "text": "The team met to discuss \"Database Alignment Sync\". Alice led the discussion. Bob proposed PostgreSQL and agreed to write the release notes.",
      "citations": [{ "timestamp": "00:15" }, { "timestamp": "00:30" }]
    },
    "decisions": [
      {
        "text": "Confirmed decision: Bob mentioned: \"I propose PostgreSQL.\"",
        "citations": [{ "timestamp": "00:30" }]
      }
    ],
    "actionItems": [
      {
        "id": "35f85223-6f2f-4732-85a6-b6fbb1e365d8",
        "task": "Action: Sure, I will write the release notes.",
        "assignee": "Bob",
        "dueDate": "2026-06-17T00:00:00.000Z",
        "status": "PENDING",
        "citations": [{ "timestamp": "01:00" }]
      }
    ]
  }
}
```

### Overdue Task Detection Output
```json
{
  "traceId": "1970fb44-5658-4854-a275-cd1f6deffc4c",
  "success": true,
  "data": [
    {
      "id": "4d0a0c27-7d54-46bf-b02a-ac38f87025a5",
      "meetingId": "598d3b59-7583-4e7e-9762-c783bf009f75",
      "task": "Simulated overdue reminder task",
      "assignee": "Alice",
      "dueDate": "2026-05-01T12:00:00.000Z",
      "status": "PENDING",
      "meeting": {
        "title": "Database Alignment Sync",
        "meetingDate": "2026-06-10T10:18:44.891Z"
      }
    }
  ]
}
```

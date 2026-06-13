# Testing Subsystem

This document covers the testing methodology, suite structure, and execution steps for the Meeting Intelligence Service.

## 1. Test Framework (Vitest)

We selected **Vitest** for unit and integration testing. Vitest provides ESM compatibility, native TypeScript transpilation, fast parallel executions, and standard Jest compatibility (`describe`, `it`, `expect`, `vi.mock`).

## 2. Test Cases and Coverage

The test suite is organized under `src/__tests__/`:

### 1. Authentication (`auth.test.ts`)
- **Password Hashing**: Verifies that passwords are successfully hashed using `bcryptjs` and verified with the correct hash, while returning false for incorrect values.
- **JWT Token Issuance**: Verifies that tokens are generated with user payloads (id, email, name) and successfully verified.
- **Validation**: Assures that malformed tokens return `null`.

### 2. AI Meeting Analysis (`ai.test.ts`)
- **Fallback Verification**: Validates that when API keys are absent, the grounded mock engine is automatically invoked and returns a structurally valid result.
- **Grounding Compliance**: Checks that decisions, summaries, and action items have correct citations matching actual timestamps present in the segments.
- **Field Constraints**: Asserts that assignees map to actual participants, and due dates adhere to the `YYYY-MM-DD` string format.
- **No Hallucinations**: Ensures no timestamps are created outside the scope of the original segments.

### 3. Overdue Reminder cron (`reminders.test.ts`)
- **Overdue Logic**: Verifies that only action items with `status != COMPLETED` and a past `dueDate` are collected.
- **Telegram Dispatches**: Asserts that formatting maps to task details, due dates, assignee, and meeting names.
- **History Logging**: Asserts that `ReminderHistory` database entries are successfully logged with `SUCCESS` or `FAILED` states depending on the Telegram bot's request responses.

## 3. Running Tests

Install dependencies if needed, then run:

```bash
# Run tests once
npm run test

# Run tests in watch mode
npx vitest
```

## 4. Test Output Example

When running successfully, the output should resemble:

```
 RUN  v3.2.6 /Users/harshitasingh/HINTRO/hint

 ✓ src/__tests__/reminders.test.ts (2 tests)
 ✓ src/__tests__/ai.test.ts (3 tests)
 ✓ src/__tests__/auth.test.ts (3 tests)

 Test Files  3 passed (3)
      Tests  8 passed (8)
   Duration  530ms
```

# Changelog

All notable changes to the Meeting Intelligence Service will be documented in this file.

## [1.0.0] - 2026-06-10

### Added
- **Core Architecture**: Initial Next.js 16 App Router setup with TypeScript and Prisma ORM.
- **Request Tracing & Logging**: Built-in Edge middleware and API wrapper providing `traceId` propagation and structured JSON console logging.
- **Authentication**: JWT-based sign-in and registration endpoints (`POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`).
- **Meeting Management**: Paginated list query and transactional creations (`POST /api/meetings`, `GET /api/meetings`, `GET /api/meetings/:id`).
- **AI Analysis**: Citation-grounded meeting analysis with Gemini and OpenAI interfaces, featuring automatic action item persistence and a grounded local fallback simulator.
- **Action Item Tracking**: Full action item listings, status update patches, and an overdue detector.
- **Cron Scheduler**: Automatic hourly background checker using `node-cron` to send overdue reminders via Telegram and write history logs.
- **System Endpoints**: `/health` status check, candidate `/api/evaluation` details, and interactive Swagger documentation at `/api/docs`.
- **Infrastructure**: Multi-stage `Dockerfile`, `docker-compose.yml` for DB dependency management, and `vitest` unit-testing harness.

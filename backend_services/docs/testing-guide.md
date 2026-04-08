# Web3Cash Backend Testing Guide

## Purpose

This guide explains how to run, understand, and extend the testing setup for the Web3Cash backend.

The backend uses:

- **TypeScript**
- **Fastify**
- **Prisma**
- **Vitest**

## Test Structure

The current test suite is organized into two main layers.

## 1. Unit and Domain Tests

These validate isolated business logic without booting the full application.

### Files

- `tests/unit/domain.test.ts`
- `tests/unit/sybil-referrals.test.ts`
- `tests/unit/verification.test.ts`

### Purpose

These tests verify:

- money helpers
- subscription helpers
- balance accounting
- sybil scoring
- referral lineage and payouts
- quest verification engine logic

## 2. Route/Integration Tests

These validate real Fastify route execution using `app.inject()`.

### Files

- `tests/e2e/app-routes.test.ts`
- `tests/e2e/project-admin-routes.test.ts`

### Purpose

These tests verify:

- route registration and request handling
- authentication and authorization behavior
- request validation behavior
- onboarding/admin workflow wiring

### Important Note

These route tests use:

- the real Fastify app
- mocked Prisma access

That means they validate route behavior and handler wiring, but not full real-database behavior for every endpoint.

## Prerequisites

Before running tests, install dependencies.

```bash
npm install
```

If Prisma client has not been generated yet, run:

```bash
npx prisma generate
```

## Useful Commands

## Run the Full Test Suite

```bash
npm test
```

## Run Build Validation

```bash
npm run build
```

## Run Build + Tests Together

```bash
npm run build && npm test
```

## Run a Specific Test File

```bash
npx vitest run tests/unit/verification.test.ts
```

Example:

```bash
npx vitest run tests/e2e/project-admin-routes.test.ts
```

## Run Tests in Watch Mode

```bash
npm run test:watch
```

## Existing Test Coverage Summary

## Domain Logic Covered

- reward accounting
- withdrawal locking and settlement
- refund behavior
- tier pricing and access comparisons
- sybil score derivation and scoring
- referral lineage creation
- referral reward calculation
- quest auto-verification
- quest rejection logic
- manual review queueing
- manual approval/rejection

## Routes Covered

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/subscriptions/subscribe`
- `GET /api/subscriptions/me`
- `POST /api/subscriptions/cancel`
- `POST /api/withdrawals`
- `POST /api/projects/applications`
- `POST /api/projects/:projectId/campaigns`
- `GET /api/referrals/me`
- `GET /api/admin/projects/pending`
- `POST /api/admin/projects/:projectId/review`

## Test Environment Behavior

A shared test setup file is used:

- `tests/setup.ts`

This file provides:

- default `NODE_ENV=test`
- fallback environment variables
- mock cleanup between tests

## Environment Variables Used in Tests

The test setup provides safe fallback values for:

- `NODE_ENV`
- `DATABASE_URL`
- `JWT_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

These fallbacks allow tests to run even when the local environment is incomplete.

## Running Real Database Validation

Automated route tests do not use the real database by default.
To validate the backend against PostgreSQL, run the following manually.

## Push Prisma Schema

```bash
npx prisma db push
```

## Run Seed

```bash
npx tsx prisma/seed.ts
```

## Start the Server

```bash
npx tsx src/server.ts
```

## Check Health Endpoint

```bash
curl http://127.0.0.1:3000/api/health
```

If you want to use a different port:

```bash
PORT=3101 npx tsx src/server.ts
```

Then:

```bash
curl http://127.0.0.1:3101/api/health
```

## Recommended Local Validation Workflow

For normal development, use this order:

### 1. Install dependencies

```bash
npm install
```

### 2. Generate Prisma client

```bash
npx prisma generate
```

### 3. Build

```bash
npm run build
```

### 4. Run tests

```bash
npm test
```

### 5. Optionally validate against the real DB

```bash
npx prisma db push
npx tsx prisma/seed.ts
npx tsx src/server.ts
```

## How to Add New Tests

## Add a New Unit Test

Place new isolated business-logic tests in:

- `tests/unit/`

Use this style when testing:

- pure helpers
- calculation logic
- scoring logic
- transaction helper behavior with lightweight mocks

### Good candidates

- analytics reducers
- budget calculations
- withdrawal review helper logic
- notification decision logic

## Add a New Route Test

Place new route/integration tests in:

- `tests/e2e/`

Use this style when testing:

- auth guards
- validation responses
- route success/failure branches
- admin-only endpoints
- onboarding flows

### Best practice

- boot the app with `buildApp()`
- use `app.inject()`
- mock Prisma only as deeply as required
- keep test state local and reset between tests

## Testing Guidelines

## Prefer Small Focused Tests

Each test should validate one meaningful behavior.

Good:

- rejects low sybil users
- queues manual review for custom quests
- blocks non-admin access

Avoid overly broad tests that validate many unrelated branches at once.

## Test High-Risk Business Logic First

Prioritize tests for:

- money movement
- referrals
- verification outcomes
- admin approvals/rejections
- access control

## Assert Business Outcomes, Not Just Status Codes

Prefer assertions like:

- status transition changed correctly
- notification was created
- reward amount was correct
- balance changed correctly

Not only:

- response was `200`

## Keep Mocks Honest

When mocking Prisma, return shapes that match the real route usage.

Examples:

- if a route uses `include: { project: true }`, the mock should return `project`
- if a route uses related user data, the mock should include the relevant relation fields

## Suggested Next Tests to Add

The following areas still deserve more coverage.

## High Priority

- admin completion review route
- admin withdrawal review route
- quest submission route edge cases
- project analytics route
- wallet creation route
- user profile update route

## Medium Priority

- invalid payload matrix for all critical routes
- duplicate quest submission behavior
- minimum/maximum withdrawal edges
- campaign budget exhaustion during verification

## Advanced Priority

- real database integration tests using an isolated test schema
- concurrency tests for duplicate submissions/reviews
- CI coverage thresholds

## Known Limitation of Current Test Design

Current route tests are not full real-database integration tests.

They validate:

- Fastify routing
- guards
- handler logic
- request/response behavior

They do not validate every route through a real Postgres-backed execution path.

For maximum confidence, add a dedicated integration layer using:

- separate test database or schema
- Prisma setup/teardown helpers
- seed fixtures

## Troubleshooting

## Build Fails Before Tests Run

Try:

```bash
npx prisma generate
npm run build
```

## Environment Variable Errors

Check that `.env` or your shell provides:

- `DATABASE_URL`
- `JWT_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

The tests use fallback values, but live runtime validation needs real values.

## Prisma Client Mismatch

If the schema changed, regenerate Prisma client:

```bash
npx prisma generate
```

## Route Test Mock Failures

If a route test fails unexpectedly:

- inspect whether the mocked Prisma return shape matches the route's `include` or `select` usage
- verify related objects are present when expected
- verify status enums match route branches exactly

## Summary

Use this guide as the standard workflow for validating backend changes:

```bash
npm run build && npm test
```

For deeper validation, also run:

```bash
npx prisma db push
npx tsx prisma/seed.ts
npx tsx src/server.ts
```

The current test suite gives solid confidence in the core Web3Cash backend flows and provides a good base for expanding into broader integration and CI coverage.

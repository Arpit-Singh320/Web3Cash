import { afterEach, beforeEach, vi } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.DATABASE_URL ?? 'postgresql://test:test@localhost:5432/web3cash_test';
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'test-secret-123';
process.env.ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@web3cash.local';
process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'Admin123!';

beforeEach(() => {
  vi.useRealTimers();
});

afterEach(() => {
  vi.clearAllMocks();
});

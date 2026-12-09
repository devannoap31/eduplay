import { describe, it, expect, vi } from 'vitest';
import { HealthService } from './health.service.js';
import { PrismaService } from '../../database/prisma.service.js';

describe('HealthService', () => {
  it('should return ok status and database disconnection if db is not reached', async () => {
    const mockPrisma = {
      $queryRaw: vi.fn().mockRejectedValue(new Error('Connection failed')),
    } as unknown as PrismaService;

    const service = new HealthService(mockPrisma);
    const result = await service.check();

    expect(result.status).toBe('ok');
    expect(result.service).toBe('TIRTANUSA API Backend');
    expect(result.database.status).toContain('disconnected');
  });
});

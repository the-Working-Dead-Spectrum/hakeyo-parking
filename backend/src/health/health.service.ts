import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HealthService {
  constructor(private prisma: PrismaService) {}

  async check() {
    const checks = await Promise.allSettled([
      this.checkDatabase(),
      this.checkMemory()
    ]);

    const dbCheck = checks[0];
    const memoryCheck = checks[1];

    return {
      status: dbCheck.status === 'fulfilled' && memoryCheck.status === 'fulfilled' ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      checks: {
        database: dbCheck.status === 'fulfilled' ? { status: 'up', ...dbCheck.value } : { status: 'down', error: dbCheck.reason?.message },
        memory: memoryCheck.status === 'fulfilled' ? { status: 'up', ...memoryCheck.value } : { status: 'down', error: memoryCheck.reason?.message }
      }
    };
  }

  private async checkDatabase() {
    const start = Date.now();
    await this.prisma.$queryRaw`SELECT 1`;
    return { latencyMs: Date.now() - start };
  }

  private async checkMemory() {
    const used = process.memoryUsage();
    return {
      heapUsedMb: Math.round(used.heapUsed / 1024 / 1024),
      heapTotalMb: Math.round(used.heapTotal / 1024 / 1024),
      rssMb: Math.round(used.rss / 1024 / 1024)
    };
  }
}
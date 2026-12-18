import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthService } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  @ApiResponse({ status: 503, description: 'Service is degraded' })
  async check() {
    return this.healthService.check();
  }

  @Get('ready')
  @ApiOperation({ summary: 'Readiness check for Kubernetes' })
  async ready() {
    const health = await this.healthService.check();
    if (health.status === 'ok') {
      return { status: 'ready' };
    }
    throw new Error('Service not ready');
  }

  @Get('live')
  @ApiOperation({ summary: 'Liveness check for Kubernetes' })
  live() {
    return { status: 'alive' };
  }
}
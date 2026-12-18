import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async getSettings() {
    let settings = await this.prisma.setting.findFirst();
    if (!settings) {
      settings = await this.prisma.setting.create({
        data: {
          ratePer24h: 2000,
          currency: 'XOF',
          timezone: 'Africa/Abidjan',
          parkingName: 'HAKEYO',
          smsEnabled: false,
          smsProvider: 'mock'
        }
      });
    }
    return settings;
  }

  async update(updateSettingsDto: UpdateSettingsDto) {
    const settings = await this.prisma.setting.findFirst();
    if (!settings) {
      throw new NotFoundException('Settings not found');
    }
    return this.prisma.setting.update({
      where: { id: settings.id },
      data: updateSettingsDto
    });
  }

  async getRatePer24h() {
    const settings = await this.getSettings();
    return settings.ratePer24h;
  }

  async getCurrency() {
    const settings = await this.getSettings();
    return settings.currency;
  }

  async getTimezone() {
    const settings = await this.getSettings();
    return settings.timezone;
  }
}
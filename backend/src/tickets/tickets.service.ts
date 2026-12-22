import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { TicketStatus, VehicleStatus, PaymentStatus } from '@prisma/client';
import { PricingService } from '../pricing/pricing.service';
import { UserRole } from '../auth/dto/register.dto';
import * as crypto from 'crypto';

@Injectable()
export class TicketsService {
  constructor(
    private prisma: PrismaService,
    private pricingService: PricingService
  ) {}

  private readonly activeTicketWhere = { deletedAt: null };

  private buildWhere(siteId?: string, additionalWhere: Record<string, any> = {}) {
    return {
      deletedAt: null,
      ...(siteId ? { siteId } : {}),
      ...additionalWhere
    };
  }

  private maskDriverPhone(ticket: any, userRole: string) {
    if (userRole === UserRole.AGENT) {
      return { ...ticket, driverPhone: undefined };
    }
    return ticket;
  }

  async createFromVehicleExit(vehicleId: string, siteId?: string, tx?: any) {
    const prisma = tx || this.prisma;
    const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }
    if (vehicle.status !== VehicleStatus.EXITED) {
      throw new BadRequestException('Vehicle has not exited');
    }

    const existingTicket = await prisma.ticket.findFirst({
      where: { vehicleId, deletedAt: null }
    });
    if (existingTicket) {
      return existingTicket;
    }

    const ticketNumber = this.generateTicketNumber();
    const durationHours = vehicle.durationHours || 0;
    const amount = await this.pricingService.calculateFee(durationHours);

    return prisma.ticket.create({
      data: {
        number: ticketNumber,
        vehicleId: vehicle.id,
        vehiclePlate: vehicle.plate,
        vehicleType: vehicle.type,
        entryTime: vehicle.entryTime,
        exitTime: vehicle.exitTime!,
        durationHours,
        amount,
        status: TicketStatus.PENDING,
        siteId: vehicle.siteId,
        ownerId: vehicle.ownerId
      }
    });
  }

  async create(createTicketDto: CreateTicketDto, siteId: string) {
    const data: any = {
      ...createTicketDto,
      number: this.generateTicketNumber(),
      siteId
    };
    if (!data.vehicleId) {
      delete data.vehicleId;
    }
    if (data.status === TicketStatus.PAID) {
      throw new BadRequestException('A PAID ticket requires a completed payment; create it as PENDING and pay separately.');
    }
    // Server-authoritative pricing (R6): duration derived from entry/exit, amount never client-supplied.
    const entryMs = new Date(data.entryTime).getTime();
    const exitMs = new Date(data.exitTime).getTime();
    if (!Number.isFinite(entryMs) || !Number.isFinite(exitMs) || exitMs <= entryMs) {
      throw new BadRequestException('exitTime must be after entryTime');
    }
    const durationHours = Math.ceil((exitMs - entryMs) / (1000 * 60 * 60));
    data.durationHours = durationHours;
    data.amount = await this.pricingService.calculateFee(durationHours);
    return this.prisma.ticket.create({ data });
  }

  private parsePaging(page: unknown, limit: unknown) {
    const pageNumber = Number.parseInt(String(page ?? 1), 10);
    const limitNumber = Number.parseInt(String(limit ?? 20), 10);
    return {
      page: Number.isFinite(pageNumber) && pageNumber > 0 ? pageNumber : 1,
      limit: Number.isFinite(limitNumber) && limitNumber > 0 ? limitNumber : 20
    };
  }

  async findAll(status?: TicketStatus, page = 1, limit = 20, siteId?: string, userRole: string = UserRole.AGENT) {
    const { page: pageNumber, limit: limitNumber } = this.parsePaging(page, limit);
    const where = this.buildWhere(siteId, status ? { status } : {});
    const [data, total] = await Promise.all([
      this.prisma.ticket.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (pageNumber - 1) * limitNumber,
        take: limitNumber
      }),
      this.prisma.ticket.count({ where })
    ]);
    
    const maskedData = data.map(t => this.maskDriverPhone(t, userRole));
    return { data: maskedData, total, page: pageNumber, limit: limitNumber };
  }

  /**
   * Get complete history: exited vehicles (tickets) + currently parked vehicles
   * Supports keyset pagination via `cursor` (ISO-8601 datetime) to avoid duplicates/gaps.
   */
  async findHistory(page = 1, limit = 20, siteId?: string, userRole: string = UserRole.AGENT, cursor?: string) {
    const limitNumber = Number.isFinite(Number(limit)) && Number(limit) > 0 ? Number(limit) : 20;
    const take = limitNumber + 1; // fetch one extra to detect next page

    const cursorDate = cursor ? new Date(cursor) : undefined;

    // Get exited vehicles from tickets with keyset pagination
    const ticketWhere: Record<string, any> = this.buildWhere(siteId);
    if (cursorDate) {
      ticketWhere.entryTime = { lte: cursorDate };
    }

    const [tickets] = await Promise.all([
      this.prisma.ticket.findMany({
        where: ticketWhere,
        orderBy: [{ entryTime: 'desc' }, { id: 'desc' }],
        take,
        include: { payments: { where: { deletedAt: null }, orderBy: { paidAt: 'desc' }, take: 1 } }
      })
    ]);

    // Get currently parked vehicles with keyset pagination
    const vehicleWhere: Record<string, any> = this.buildWhere(siteId, { status: VehicleStatus.PARKED });
    if (cursorDate) {
      vehicleWhere.entryTime = { lte: cursorDate };
    }

    const [parkedVehicles] = await Promise.all([
      this.prisma.vehicle.findMany({
        where: vehicleWhere,
        orderBy: [{ entryTime: 'desc' }, { id: 'desc' }],
        take
      })
    ]);

    // Transform parked vehicles to match ticket structure for frontend
    const parkedAsHistory = parkedVehicles.map(v => ({
      id: v.id,
      number: `PK-${v.id.substring(0, 8)}`,
      vehicleId: v.id,
      vehiclePlate: v.plate,
      vehicleType: v.type,
      entryTime: v.entryTime,
      exitTime: null,
      durationHours: null,
      amount: 0,
      status: TicketStatus.PENDING,
      createdAt: v.createdAt,
      isParked: true,
      driverPhone: v.driverPhone
    }));

    // Transform tickets to include isParked flag
    const ticketsWithFlag = tickets.map(t => ({ ...t, isParked: false }));

    // Merge and sort by entry time (newest first), then id desc for stable ordering
    const combined = [...ticketsWithFlag, ...parkedAsHistory]
      .sort((a, b) => {
        const timeDiff = new Date(b.entryTime).getTime() - new Date(a.entryTime).getTime();
        if (timeDiff !== 0) return timeDiff;
        return String(b.id).localeCompare(String(a.id));
      })
      .slice(0, limitNumber);

    // Determine next cursor
    let nextCursor: string | undefined;
    if (combined.length === limitNumber) {
      const last = combined[limitNumber - 1];
      nextCursor = last.entryTime.toISOString();
    }

    // Mask driverPhone for agents
    const maskedCombined = combined.map(item => this.maskDriverPhone(item, userRole));

    // Count total for backward compatibility
    const [totalTickets, totalParked] = await Promise.all([
      this.prisma.ticket.count({ where: this.buildWhere(siteId) }),
      this.prisma.vehicle.count({ where: this.buildWhere(siteId, { status: VehicleStatus.PARKED }) })
    ]);

    return {
      data: maskedCombined,
      total: totalTickets + totalParked,
      page,
      limit: limitNumber,
      cursor,
      nextCursor
    };
  }

  async findById(id: string, siteId?: string, tx?: any) {
    const prisma = tx || this.prisma;
    const where = siteId ? { id, siteId } : { id };
    const ticket = await prisma.ticket.findUnique({
      where,
      include: { payments: { where: { deletedAt: null } } }
    });
    if (!ticket || ticket.deletedAt) {
      throw new NotFoundException('Ticket not found');
    }
    return ticket;
  }

  async findByNumber(number: string, siteId?: string) {
    const where = siteId ? { number, siteId } : { number };
    const ticket = await this.prisma.ticket.findUnique({ 
      where,
      include: { payments: { where: { deletedAt: null } } }
    });
    if (ticket?.deletedAt) {
      return null;
    }
    return ticket;
  }

  async update(id: string, updateTicketDto: UpdateTicketDto, siteId?: string) {
    await this.findById(id, siteId);
    // durationHours, entryTime, exitTime, amount are read-only after creation.
    // They are derived from the linked vehicle's entryTime/exitTime and current rate settings.
    const data: any = {};
    if (updateTicketDto.status !== undefined) {
      data.status = updateTicketDto.status;
    }
    if (updateTicketDto.notes !== undefined) {
      data.notes = updateTicketDto.notes;
    }

    return this.prisma.ticket.update({
      where: { id },
      data
    });
  }

  async markAsPaid(id: string, siteId?: string, tx?: any) {
    const prisma = tx || this.prisma;
    const ticket = await this.findById(id, siteId, prisma);
    
    // Check for completed payment
    const completedPayment = await prisma.payment.findFirst({
      where: {
        ticketId: id,
        status: PaymentStatus.COMPLETED,
        deletedAt: null
      }
    });
    
    if (!completedPayment) {
      throw new BadRequestException('Ticket must have a completed payment before marking as paid');
    }
    
    if (ticket.status === TicketStatus.PAID) {
      return ticket;
    }
    
    return prisma.ticket.update({
      where: { id },
      data: { status: TicketStatus.PAID }
    });
  }

  async remove(id: string, siteId?: string) {
    await this.findById(id, siteId);
    // Soft delete - set deletedAt
    return this.prisma.ticket.update({
      where: { id },
      data: { deletedAt: new Date() }
    });
  }

  async getStats(siteId?: string) {
    const where = this.buildWhere(siteId);
    const [pending, paid, total, revenue] = await Promise.all([
      this.prisma.ticket.count({ where: { ...where, status: TicketStatus.PENDING } }),
      this.prisma.ticket.count({ where: { ...where, status: TicketStatus.PAID } }),
      this.prisma.ticket.count({ where }),
      this.prisma.ticket.aggregate({
        where: { ...where, status: TicketStatus.PAID },
        _sum: { amount: true }
      })
    ]);
    return { pending, paid, total, revenue: revenue._sum.amount || 0 };
  }

  private generateTicketNumber(): string {
    const date = new Date();
    const prefix = `TK${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}`;
    const random = crypto.randomBytes(4).toString('hex').toUpperCase();
    return `${prefix}-${random}`;
  }
}
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { TicketStatus, VehicleStatus } from '@prisma/client';

@Injectable()
export class TicketsService {
  constructor(private prisma: PrismaService) {}

  async createFromVehicleExit(vehicleId: string) {
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }
    if (vehicle.status !== VehicleStatus.EXITED) {
      throw new BadRequestException('Vehicle has not exited');
    }

    const existingTicket = await this.prisma.ticket.findUnique({ where: { vehicleId } });
    if (existingTicket) {
      return existingTicket;
    }

    const ticketNumber = this.generateTicketNumber();
    const durationHours = vehicle.durationHours || 0;
    const ratePer24h = 2000;
    const periods = Math.ceil(durationHours / 24);
    const amount = periods * ratePer24h;

    return this.prisma.ticket.create({
      data: {
        number: ticketNumber,
        vehicleId: vehicle.id,
        vehiclePlate: vehicle.plate,
        vehicleType: vehicle.type,
        entryTime: vehicle.entryTime,
        exitTime: vehicle.exitTime!,
        durationHours,
        amount,
        status: TicketStatus.PENDING
      }
    });
  }

  async create(createTicketDto: CreateTicketDto) {
    const data: any = {
      ...createTicketDto,
      number: this.generateTicketNumber()
    };
    if (!data.vehicleId) {
      delete data.vehicleId;
    }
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

  async findAll(status?: TicketStatus, page = 1, limit = 20) {
    const { page: pageNumber, limit: limitNumber } = this.parsePaging(page, limit);
    const where = status ? { status } : {};
    const [data, total] = await Promise.all([
      this.prisma.ticket.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (pageNumber - 1) * limitNumber,
        take: limitNumber
      }),
      this.prisma.ticket.count({ where })
    ]);
    return { data, total, page: pageNumber, limit: limitNumber };
  }

  /**
   * Get complete history: exited vehicles (tickets) + currently parked vehicles
   */
  async findHistory(page = 1, limit = 20) {
    const { page: pageNumber, limit: limitNumber } = this.parsePaging(page, limit);
    const skip = (pageNumber - 1) * limitNumber;

    // Get exited vehicles from tickets
    const [tickets, totalTickets] = await Promise.all([
      this.prisma.ticket.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNumber,
        include: { payments: { orderBy: { paidAt: 'desc' }, take: 1 } }
      }),
      this.prisma.ticket.count()
    ]);

    // Get currently parked vehicles
    const [parkedVehicles, totalParked] = await Promise.all([
      this.prisma.vehicle.findMany({
        where: { status: VehicleStatus.PARKED },
        orderBy: { entryTime: 'desc' },
        skip,
        take: limitNumber
      }),
      this.prisma.vehicle.count({ where: { status: VehicleStatus.PARKED } })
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

    // Merge and sort by entry time (newest first)
    const combined = [...ticketsWithFlag, ...parkedAsHistory]
      .sort((a, b) => new Date(b.entryTime).getTime() - new Date(a.entryTime).getTime())
      .slice(0, limitNumber);

    return {
      data: combined,
      total: totalTickets + totalParked,
      page: pageNumber,
      limit: limitNumber
    };
  }

  async findById(id: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      include: { payments: true }
    });
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }
    return ticket;
  }

  async findByNumber(number: string) {
    return this.prisma.ticket.findUnique({ where: { number } });
  }

  async update(id: string, updateTicketDto: UpdateTicketDto) {
    await this.findById(id);
    return this.prisma.ticket.update({
      where: { id },
      data: updateTicketDto
    });
  }

  async markAsPaid(id: string) {
    await this.findById(id);
    return this.prisma.ticket.update({
      where: { id },
      data: { status: TicketStatus.PAID }
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.ticket.delete({ where: { id } });
  }

  async getStats() {
    const [pending, paid, total, revenue] = await Promise.all([
      this.prisma.ticket.count({ where: { status: TicketStatus.PENDING } }),
      this.prisma.ticket.count({ where: { status: TicketStatus.PAID } }),
      this.prisma.ticket.count(),
      this.prisma.ticket.aggregate({
        where: { status: TicketStatus.PAID },
        _sum: { amount: true }
      })
    ]);
    return { pending, paid, total, revenue: revenue._sum.amount || 0 };
  }

  private generateTicketNumber(): string {
    const date = new Date();
    const prefix = `TK${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}`;
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${random}`;
  }
}
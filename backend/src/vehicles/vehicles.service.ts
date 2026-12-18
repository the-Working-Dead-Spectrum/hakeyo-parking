import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { VehicleStatus } from '@prisma/client';
import { TicketsService } from '../tickets/tickets.service';

@Injectable()
export class VehiclesService {
  constructor(
    private prisma: PrismaService,
    private ticketsService: TicketsService
  ) {}

  async create(createVehicleDto: CreateVehicleDto) {
    const existing = await this.prisma.vehicle.findUnique({
      where: { plate: createVehicleDto.plate.toUpperCase() }
    });
    if (existing) {
      if (existing.status === VehicleStatus.EXITED) {
        // Le véhicule est sorti : supprimer l'enregistrement pour permettre une nouvelle entrée
        await this.prisma.vehicle.delete({ where: { id: existing.id } });
      } else {
        throw new ConflictException('Vehicle with this plate already exists');
      }
    }

    return this.prisma.vehicle.create({
      data: {
        plate: createVehicleDto.plate.toUpperCase(),
        type: createVehicleDto.type,
        driverPhone: createVehicleDto.driverPhone || null
      }
    });
  }

  private parsePaging(page: unknown, limit: unknown) {
    const pageNumber = Number.parseInt(String(page ?? 1), 10);
    const limitNumber = Number.parseInt(String(limit ?? 20), 10);
    return {
      page: Number.isFinite(pageNumber) && pageNumber > 0 ? pageNumber : 1,
      limit: Number.isFinite(limitNumber) && limitNumber > 0 ? limitNumber : 20
    };
  }

  async findAll(status?: VehicleStatus, page = 1, limit = 20) {
    const { page: pageNumber, limit: limitNumber } = this.parsePaging(page, limit);
    const where = status ? { status } : {};
    const [data, total] = await Promise.all([
      this.prisma.vehicle.findMany({
        where,
        orderBy: { entryTime: 'desc' },
        skip: (pageNumber - 1) * limitNumber,
        take: limitNumber
      }),
      this.prisma.vehicle.count({ where })
    ]);
    return { data, total, page: pageNumber, limit: limitNumber };
  }

  async findParked() {
    return this.prisma.vehicle.findMany({
      where: { status: VehicleStatus.PARKED },
      orderBy: { entryTime: 'asc' }
    });
  }

  async findById(id: string) {
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id } });
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }
    return vehicle;
  }

  async findByPlate(plate: string) {
    return this.prisma.vehicle.findUnique({
      where: { plate: plate.toUpperCase() }
    });
  }

  async exitVehicle(id: string) {
    const vehicle = await this.findById(id);
    if (vehicle.status !== VehicleStatus.PARKED) {
      throw new BadRequestException('Vehicle is not currently parked');
    }

    const exitTime = new Date();
    const durationMs = exitTime.getTime() - vehicle.entryTime.getTime();
    const durationHours = Math.ceil(durationMs / (1000 * 60 * 60));
    const ratePer24h = 2000;
    const periods = Math.ceil(durationHours / 24);
    const amount = periods * ratePer24h;

    const updatedVehicle = await this.prisma.vehicle.update({
      where: { id },
      data: {
        status: VehicleStatus.EXITED,
        exitTime,
        durationHours,
        amount
      }
    });

    // Créer automatiquement le ticket à la sortie du véhicule
    const ticket = await this.ticketsService.createFromVehicleExit(id);

    return { ...updatedVehicle, ticketId: ticket.id };
  }

  async update(id: string, updateVehicleDto: UpdateVehicleDto) {
    await this.findById(id);
    return this.prisma.vehicle.update({
      where: { id },
      data: updateVehicleDto
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.vehicle.delete({ where: { id } });
  }

  async getStats() {
    const startOfDay = new Date(new Date().setHours(0, 0, 0, 0));
    const [parked, exitedToday, enteredToday, total] = await Promise.all([
      this.prisma.vehicle.count({ where: { status: VehicleStatus.PARKED } }),
      this.prisma.vehicle.count({
        where: {
          status: VehicleStatus.EXITED,
          exitTime: { gte: startOfDay }
        }
      }),
      this.prisma.vehicle.count({
        where: {
          entryTime: { gte: startOfDay }
        }
      }),
      this.prisma.vehicle.count()
    ]);
    return { parked, exitedToday, enteredToday, total };
  }
}
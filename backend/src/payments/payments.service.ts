import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { PaymentStatus, PaymentMethod } from '@prisma/client';
import { TicketsService } from '../tickets/tickets.service';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private ticketsService: TicketsService
  ) {}

  async create(createPaymentDto: CreatePaymentDto) {
    const ticket = await this.ticketsService.findById(createPaymentDto.ticketId);

    if (ticket.status === 'PAID') {
      throw new ConflictException('Ticket is already paid');
    }

    const existingPayment = await this.prisma.payment.findFirst({
      where: {
        ticketId: createPaymentDto.ticketId,
        status: PaymentStatus.COMPLETED
      }
    });
    if (existingPayment) {
      throw new ConflictException('Payment already completed for this ticket');
    }

    if (createPaymentDto.amount !== ticket.amount) {
      throw new BadRequestException(`Payment amount must match ticket amount: ${ticket.amount} XOF`);
    }

    const paymentNumber = this.generatePaymentNumber();

    const payment = await this.prisma.payment.create({
      data: {
        number: paymentNumber,
        ticketId: createPaymentDto.ticketId,
        method: createPaymentDto.method,
        amount: createPaymentDto.amount,
        status: PaymentStatus.COMPLETED,
        reference: createPaymentDto.reference,
        notes: createPaymentDto.notes,
        paidAt: new Date()
      }
    });

    await this.ticketsService.markAsPaid(createPaymentDto.ticketId);

    return payment;
  }

  async findAll(status?: PaymentStatus, page = 1, limit = 20) {
    const where = status ? { status } : {};
    const [data, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { ticket: true }
      }),
      this.prisma.payment.count({ where })
    ]);
    return { data, total, page, limit };
  }

  async findById(id: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: { ticket: true }
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    return payment;
  }

  async findByNumber(number: string) {
    return this.prisma.payment.findUnique({
      where: { number },
      include: { ticket: true }
    });
  }

  async update(id: string, updatePaymentDto: UpdatePaymentDto) {
    await this.findById(id);
    return this.prisma.payment.update({
      where: { id },
      data: updatePaymentDto
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.payment.delete({ where: { id } });
  }

  async getStats() {
    const [completed, pending, failed, total, revenue] = await Promise.all([
      this.prisma.payment.count({ where: { status: PaymentStatus.COMPLETED } }),
      this.prisma.payment.count({ where: { status: PaymentStatus.PENDING } }),
      this.prisma.payment.count({ where: { status: PaymentStatus.FAILED } }),
      this.prisma.payment.count(),
      this.prisma.payment.aggregate({
        where: { status: PaymentStatus.COMPLETED },
        _sum: { amount: true }
      })
    ]);
    return { completed, pending, failed, total, revenue: revenue._sum.amount || 0 };
  }

  private generatePaymentNumber(): string {
    const date = new Date();
    const prefix = `PAY${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}`;
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${random}`;
  }
}
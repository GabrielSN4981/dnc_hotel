import { Injectable } from '@nestjs/common';
import { IReservationRepository } from '../domain/repositories/IReservation.repositories';
import { Reservation, ReservationStatus } from 'generated/prisma/client';
import { PrismaService } from 'src/modules/prisma/prisma.service';

@Injectable()
export class ReservationRepository implements IReservationRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: any): Promise<Reservation> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    return this.prisma.reservation.create({ data });
  }

  findAll(): Promise<Reservation[]> {
    return this.prisma.reservation.findMany();
  }

  findById(id: number): Promise<Reservation> {
    return this.prisma.reservation
      .findUniqueOrThrow({
        where: { id },
        include: {
          user: true,
        },
      })
      .then((reservation) => {
        if (reservation.user.avatar) {
          reservation.user.avatar = `${process.env.API_URL}/uploads/${reservation.user.avatar}`;
        }
        return reservation;
      });
  }

  findByUser(userId: number): Promise<Reservation[]> {
    return this.prisma.reservation.findMany({
      where: { userId },
      orderBy: { id: 'desc' },
    });
  }

  findByHotel(hotelId: number): Promise<Reservation[]> {
    return this.prisma.reservation
      .findMany({
        where: { hotelId },
        orderBy: { id: 'desc' },
        include: { user: true },
      })
      .then((reservations) => {
        return reservations.map((reservation) => {
          if (reservation.user.avatar) {
            reservation.user.avatar = `${process.env.API_URL}/uploads/${reservation.user.avatar}`;
          }
          return reservation;
        });
      });
  }

  updateStatus(id: number, status: ReservationStatus): Promise<Reservation> {
    return this.prisma.reservation.update({ where: { id }, data: { status } });
  }
}

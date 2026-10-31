import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { Errors } from "../../common/errors";
import { PrismaService } from "../../prisma/prisma.service";
import { pageMeta } from "../../catalog/common/query";
import { BookingsService } from "../../bookings/bookings.service";
import { ListCustomersQuery } from "./admin-customers.dto";

const MAX_RECENT_BOOKINGS = 20;

@Injectable()
export class AdminCustomersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bookings: BookingsService,
  ) {}

  async list(query: ListCustomersQuery) {
    const where: Prisma.UserWhereInput = {
      role: "CUSTOMER",
      ...(query.search
        ? {
            OR: [
              { email: { contains: query.search, mode: "insensitive" } },
              { firstName: { contains: query.search, mode: "insensitive" } },
              { lastName: { contains: query.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          countryCode: true,
          status: true,
          emailVerifiedAt: true,
          createdAt: true,
          _count: { select: { bookings: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);
    const items = rows.map((r) => ({ ...r, bookingCount: r._count.bookings, _count: undefined }));
    return { items, meta: pageMeta(query.page, query.pageSize, total) };
  }

  /** Profile fields plus the customer's own recent booking history, reusing the exact same
   *  BookingsService.listMine() view a customer sees on My Bookings — no second, divergent
   *  booking-shape is maintained for the admin side. */
  async get(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        countryCode: true,
        language: true,
        currency: true,
        role: true,
        status: true,
        emailVerifiedAt: true,
        createdAt: true,
      },
    });
    if (!user || user.role !== "CUSTOMER") throw Errors.notFound("Customer");
    const bookings = await this.bookings.listMine(id, { page: 1, pageSize: MAX_RECENT_BOOKINGS, status: undefined });
    return { ...user, bookings: bookings.items, bookingsMeta: bookings.meta };
  }
}

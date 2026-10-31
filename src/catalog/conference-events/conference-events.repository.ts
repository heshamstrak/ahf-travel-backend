import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { IdOrSlug, idOrSlugWhere } from "../common/identifiers";
import { pageOffset } from "../common/query";

export const PUBLIC_CONFERENCE_EVENT: Prisma.ConferenceEventServiceWhereInput = { status: "PUBLISHED", deletedAt: null };

/** Sessions shown to the public: open and not yet started. */
const OPEN_SESSION: Prisma.ConferenceEventSessionWhereInput = { status: "OPEN" };

export interface ConferenceEventListFilter {
  venue?: string;
  page: number;
  pageSize: number;
}

@Injectable()
export class ConferenceEventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private listWhere(filter: ConferenceEventListFilter): Prisma.ConferenceEventServiceWhereInput {
    return {
      ...PUBLIC_CONFERENCE_EVENT,
      ...(filter.venue ? { venue: { equals: filter.venue, mode: "insensitive" } } : {}),
    };
  }

  async list(filter: ConferenceEventListFilter) {
    const where = this.listWhere(filter);
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.conferenceEventService.findMany({
        where,
        orderBy: [{ name: "asc" }, { id: "asc" }],
        skip: pageOffset(filter.page, filter.pageSize),
        take: filter.pageSize,
        include: {
          sessions: {
            where: { ...OPEN_SESSION, startsAt: { gte: new Date() } },
            orderBy: [{ startsAt: "asc" }, { id: "asc" }],
            take: 1,
            select: { startsAt: true },
          },
        },
      }),
      this.prisma.conferenceEventService.count({ where }),
    ]);
    return { rows, total };
  }

  findPublic(key: IdOrSlug) {
    return this.prisma.conferenceEventService.findFirst({ where: { ...idOrSlugWhere(key), ...PUBLIC_CONFERENCE_EVENT } });
  }

  findPublicId(key: IdOrSlug) {
    return this.prisma.conferenceEventService.findFirst({ where: { ...idOrSlugWhere(key), ...PUBLIC_CONFERENCE_EVENT }, select: { id: true } });
  }

  sessionsIn(serviceId: string, from: Date, to: Date) {
    return this.prisma.conferenceEventSession.findMany({
      where: { serviceId, ...OPEN_SESSION, startsAt: { gte: from, lte: to } },
      orderBy: [{ startsAt: "asc" }, { id: "asc" }],
      select: { id: true, startsAt: true, capacity: true, heldSeats: true, bookedSeats: true, priceOverride: true, overrideCurrency: true },
    });
  }
}

import { randomUUID } from "crypto";
import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { Errors } from "../../common/errors";
import { writeAudit } from "../../common/audit";
import { PrismaService } from "../../prisma/prisma.service";
import { PageQueryDto, pageMeta } from "../../catalog/common/query";
import { MediaReader } from "../../catalog/common/media";
import { AdminActor, auditActorOf } from "../common/admin-actor";
import { ContentStatusCode } from "../common/set-status.dto";
import { CreateConferenceEventServiceDto, UpdateConferenceEventServiceDto } from "./admin-conference-events.dto";

@Injectable()
export class AdminConferenceEventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaReader,
  ) {}

  /** basePrice/currency are required exactly when the service is sold at a fixed price — a DTO
   *  cross-field rule, not expressible as a DB CHECK (see schema.prisma). */
  private assertPriceMatchesMode(pricingMode: string, basePrice: number | undefined, currency: string | undefined): void {
    if (pricingMode === "FIXED_PRICE" && (basePrice === undefined || currency === undefined)) {
      throw Errors.conflict("VALIDATION_FAILED", "basePrice and currency are required when pricingMode is FIXED_PRICE");
    }
  }

  async list(query: PageQueryDto) {
    const where: Prisma.ConferenceEventServiceWhereInput = { deletedAt: null };
    const now = new Date();
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.conferenceEventService.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        include: { _count: { select: { sessions: { where: { startsAt: { gt: now }, status: "OPEN" } } } } },
      }),
      this.prisma.conferenceEventService.count({ where }),
    ]);
    const covers = await this.media.coversByOwner(
      "CONFERENCE_EVENT",
      rows.map((r) => r.id),
    );
    const items = rows.map((r) => ({ ...r, upcomingSessionCount: r._count.sessions, cover: covers.get(r.id) ?? null }));
    return { items, meta: pageMeta(query.page, query.pageSize, total) };
  }

  async get(id: string) {
    const row = await this.prisma.conferenceEventService.findUnique({ where: { id }, include: { sessions: { orderBy: { startsAt: "asc" } } } });
    if (!row || row.deletedAt) throw Errors.notFound("Conference or event");
    return row;
  }

  async create(dto: CreateConferenceEventServiceDto, actor: AdminActor) {
    this.assertPriceMatchesMode(dto.pricingMode, dto.basePrice, dto.currency);
    const existing = await this.prisma.conferenceEventService.findUnique({ where: { slug: dto.slug } });
    if (existing) throw Errors.conflict("SLUG_TAKEN", "This slug is already in use");

    return this.prisma.$transaction(async (tx) => {
      const row = await tx.conferenceEventService.create({
        data: {
          id: randomUUID(),
          slug: dto.slug,
          name: dto.name,
          description: dto.description,
          venue: dto.venue ?? null,
          organizerName: dto.organizerName ?? null,
          pricingMode: dto.pricingMode,
          basePrice: dto.pricingMode === "FIXED_PRICE" ? dto.basePrice : null,
          currency: dto.pricingMode === "FIXED_PRICE" ? dto.currency?.toUpperCase() : null,
          status: "DRAFT",
          createdById: actor.id,
          updatedById: actor.id,
        },
      });
      await writeAudit(tx, { actor: auditActorOf(actor), action: "conference_event.created", aggregateType: "ConferenceEventService", aggregateId: row.id, after: { slug: row.slug } });
      return row;
    });
  }

  async update(id: string, dto: UpdateConferenceEventServiceDto, actor: AdminActor) {
    const existing = await this.get(id);
    const pricingMode = dto.pricingMode ?? existing.pricingMode;
    if (dto.pricingMode !== undefined || dto.basePrice !== undefined || dto.currency !== undefined) {
      const basePrice = dto.basePrice ?? (existing.basePrice ? Number(existing.basePrice) : undefined);
      const currency = dto.currency ?? existing.currency ?? undefined;
      this.assertPriceMatchesMode(pricingMode, basePrice, currency);
    }
    return this.prisma.$transaction(async (tx) => {
      const row = await tx.conferenceEventService.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.description !== undefined ? { description: dto.description } : {}),
          ...(dto.venue !== undefined ? { venue: dto.venue } : {}),
          ...(dto.organizerName !== undefined ? { organizerName: dto.organizerName } : {}),
          ...(dto.pricingMode !== undefined ? { pricingMode: dto.pricingMode } : {}),
          ...(dto.basePrice !== undefined ? { basePrice: dto.basePrice } : {}),
          ...(dto.currency !== undefined ? { currency: dto.currency.toUpperCase() } : {}),
          ...(dto.pricingMode === "CONTACT_FOR_PRICE" ? { basePrice: null, currency: null } : {}),
          updatedById: actor.id,
        },
      });
      await writeAudit(tx, { actor: auditActorOf(actor), action: "conference_event.updated", aggregateType: "ConferenceEventService", aggregateId: id, after: dto as unknown as Prisma.InputJsonValue });
      return row;
    });
  }

  async setStatus(id: string, status: ContentStatusCode, actor: AdminActor) {
    await this.get(id);
    return this.prisma.$transaction(async (tx) => {
      const row = await tx.conferenceEventService.update({ where: { id }, data: { status, updatedById: actor.id } });
      await writeAudit(tx, { actor: auditActorOf(actor), action: "conference_event.status_changed", aggregateType: "ConferenceEventService", aggregateId: id, after: { status } });
      return row;
    });
  }

  async remove(id: string, actor: AdminActor): Promise<void> {
    await this.get(id);
    const activeBookings = await this.prisma.bookingItem.count({
      where: { productType: "CONFERENCE_EVENT", conferenceEventSession: { serviceId: id }, status: { in: ["HELD", "CONFIRMED"] } },
    });
    if (activeBookings > 0) throw Errors.conflict("CONFERENCE_EVENT_HAS_ACTIVE_BOOKINGS", "This service still has held or confirmed bookings");
    await this.prisma.$transaction(async (tx) => {
      await tx.conferenceEventService.update({ where: { id }, data: { deletedAt: new Date(), status: "ARCHIVED", updatedById: actor.id } });
      await writeAudit(tx, { actor: auditActorOf(actor), action: "conference_event.deleted", aggregateType: "ConferenceEventService", aggregateId: id, after: {} });
    });
  }
}

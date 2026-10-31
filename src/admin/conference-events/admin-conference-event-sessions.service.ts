import { randomUUID } from "crypto";
import { Injectable } from "@nestjs/common";
import { Errors } from "../../common/errors";
import { writeAudit } from "../../common/audit";
import { PrismaService } from "../../prisma/prisma.service";
import { guardedSetConferenceEventSessionCapacity } from "../common/guarded-capacity";
import { toAdminHttp } from "../common/admin-errors";
import { AdminActor, auditActorOf } from "../common/admin-actor";
import { CreateConferenceEventSessionDto, SetConferenceEventSessionStatusDto } from "./admin-conference-events.dto";

@Injectable()
export class AdminConferenceEventSessionsService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertService(serviceId: string): Promise<void> {
    const row = await this.prisma.conferenceEventService.findUnique({ where: { id: serviceId } });
    if (!row || row.deletedAt) throw Errors.notFound("Conference or event");
  }

  async list(serviceId: string) {
    await this.assertService(serviceId);
    return this.prisma.conferenceEventSession.findMany({ where: { serviceId }, orderBy: { startsAt: "asc" } });
  }

  async get(serviceId: string, sessionId: string) {
    await this.assertService(serviceId);
    const row = await this.prisma.conferenceEventSession.findFirst({ where: { id: sessionId, serviceId } });
    if (!row) throw Errors.notFound("Session");
    return row;
  }

  async create(serviceId: string, dto: CreateConferenceEventSessionDto, actor: AdminActor) {
    await this.assertService(serviceId);
    return this.prisma.$transaction(async (tx) => {
      const row = await tx.conferenceEventSession.create({
        data: {
          id: randomUUID(),
          serviceId,
          startsAt: new Date(dto.startsAt),
          capacity: dto.capacity,
          priceOverride: dto.priceOverride ?? null,
          overrideCurrency: dto.overrideCurrency?.toUpperCase() ?? null,
          status: "OPEN",
        },
      });
      await writeAudit(tx, { actor: auditActorOf(actor), action: "conference_event_session.created", aggregateType: "ConferenceEventSession", aggregateId: row.id, after: { serviceId, startsAt: dto.startsAt } });
      return row;
    });
  }

  async setCapacity(serviceId: string, sessionId: string, capacity: number, actor: AdminActor) {
    await this.get(serviceId, sessionId);
    try {
      await this.prisma.$transaction(async (tx) => {
        await guardedSetConferenceEventSessionCapacity(tx, sessionId, capacity);
        await writeAudit(tx, { actor: auditActorOf(actor), action: "conference_event_session.capacity_set", aggregateType: "ConferenceEventSession", aggregateId: sessionId, after: { capacity } });
      });
    } catch (error) {
      throw toAdminHttp(error);
    }
    return this.get(serviceId, sessionId);
  }

  async setStatus(serviceId: string, sessionId: string, dto: SetConferenceEventSessionStatusDto, actor: AdminActor) {
    await this.get(serviceId, sessionId);
    return this.prisma.$transaction(async (tx) => {
      const row = await tx.conferenceEventSession.update({ where: { id: sessionId }, data: { status: dto.status } });
      await writeAudit(tx, { actor: auditActorOf(actor), action: "conference_event_session.status_changed", aggregateType: "ConferenceEventSession", aggregateId: sessionId, after: { status: dto.status } });
      return row;
    });
  }
}

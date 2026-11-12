import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { Errors } from "../../common/errors";
import { writeAudit } from "../../common/audit";
import { PrismaService } from "../../prisma/prisma.service";
import { pageMeta } from "../../catalog/common/query";
import { AdminActor, auditActorOf } from "../common/admin-actor";
import { ListInquiriesQuery, UpdateInquiryDto } from "./admin-inquiries.dto";

@Injectable()
export class AdminInquiriesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListInquiriesQuery) {
    const where: Prisma.InquiryWhereInput = { ...(query.status ? { status: query.status } : {}) };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.inquiry.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.inquiry.count({ where }),
    ]);
    return { items: rows, meta: pageMeta(query.page, query.pageSize, total) };
  }

  async get(id: string) {
    const row = await this.prisma.inquiry.findUnique({ where: { id } });
    if (!row) throw Errors.notFound("Inquiry");

    // Every status/notes change is already written to the append-only audit log by update()
    // below — surfaced here read-only as the inquiry's status history, with nothing new to store.
    const events = await this.prisma.auditEvent.findMany({
      where: { aggregateType: "Inquiry", aggregateId: id, action: "inquiry.updated" },
      orderBy: { occurredAt: "asc" },
      select: { occurredAt: true, actorName: true, actorEmail: true, actorRole: true, after: true },
    });
    const statusHistory = events
      .map((e) => {
        const after = e.after as { status?: string; internalNotes?: string } | null;
        return {
          occurredAt: e.occurredAt,
          actor: e.actorName ?? e.actorEmail ?? "Staff",
          status: after?.status ?? null,
          notesChanged: typeof after?.internalNotes === "string",
        };
      })
      .filter((e) => e.status !== null);

    return { ...row, statusHistory };
  }

  async update(id: string, dto: UpdateInquiryDto, actor: AdminActor) {
    await this.get(id);
    if (dto.assignedToId) {
      const assignee = await this.prisma.user.findUnique({ where: { id: dto.assignedToId } });
      if (!assignee) throw Errors.notFound("Staff member");
    }
    return this.prisma.$transaction(async (tx) => {
      const row = await tx.inquiry.update({
        where: { id },
        data: {
          ...(dto.status !== undefined ? { status: dto.status, ...(dto.status !== "NEW" ? { respondedAt: new Date() } : {}) } : {}),
          ...(dto.internalNotes !== undefined ? { internalNotes: dto.internalNotes } : {}),
          ...(dto.assignedToId !== undefined ? { assignedToId: dto.assignedToId } : {}),
        },
      });
      await writeAudit(tx, { actor: auditActorOf(actor), action: "inquiry.updated", aggregateType: "Inquiry", aggregateId: id, after: dto as unknown as Prisma.InputJsonValue });
      return row;
    });
  }
}

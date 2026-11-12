import { randomUUID } from "crypto";
import { Injectable, Logger } from "@nestjs/common";
import { Errors, validationFailed } from "../common/errors";
import { PrismaService } from "../prisma/prisma.service";
import { MailService } from "../mail/mail.service";
import { CreateInquiryDto, PRODUCT_TYPES } from "./inquiries.dto";
import { InquiriesRepository, ResolvedService } from "./inquiries.repository";

type ProductTypeCode = (typeof PRODUCT_TYPES)[number];

const MAX_DETAILS_ENTRIES = 12;
const MAX_DETAIL_KEY_LENGTH = 60;
const MAX_DETAIL_VALUE_LENGTH = 300;

@Injectable()
export class InquiriesService {
  private readonly logger = new Logger("Inquiries");

  constructor(
    private readonly prisma: PrismaService,
    private readonly repo: InquiriesRepository,
    private readonly mail: MailService,
  ) {}

  async create(dto: CreateInquiryDto, customerId: string | null): Promise<{ id: string }> {
    if (Boolean(dto.productType) !== Boolean(dto.productId)) {
      throw validationFailed([
        { field: dto.productType ? "productId" : "productType", message: "productType and productId must be provided together" },
      ]);
    }

    const service = await this.resolveService(dto.productType, dto.productId);
    const details = sanitizeDetails(dto.details);

    const row = await this.repo.create(randomUUID(), dto, service, details, customerId);

    // Best-effort staff notification. A mail failure must never fail the public submission —
    // the inquiry is already saved by the time this runs.
    try {
      await this.mail.send({
        to: "inquiries@ahftravel.com",
        subject: `New inquiry from ${dto.name}`,
        text: `${dto.name}${dto.email ? ` <${dto.email}>` : ""} (${dto.phone}) via ${dto.source}${
          service.name ? ` about ${service.name}` : ""
        }:\n\n${dto.message ?? "(no message)"}`,
      });
    } catch (error) {
      this.logger.warn(`Failed to send inquiry notification for ${row.id}`, error instanceof Error ? error.stack : String(error));
    }
    return { id: row.id };
  }

  /**
   * Resolves and validates a referenced service. Neither field given → no reference (a plain
   * contact-form message). Both given → the service must exist and be publicly available, or this
   * throws 404 — a customer can never forge a service name or link an inquiry to a draft,
   * archived or nonexistent row. The returned name/slug are what gets stored; nothing client-
   * supplied about the service is ever persisted.
   */
  private async resolveService(productType: ProductTypeCode | undefined, productId: string | undefined): Promise<ResolvedService> {
    if (!productType || !productId) return { name: null, slug: null };

    switch (productType) {
      case "HOTEL": {
        const row = await this.prisma.hotel.findFirst({
          where: { id: productId, status: "PUBLISHED", deletedAt: null },
          select: { name: true, slug: true },
        });
        if (!row) throw Errors.notFound("Service");
        return { name: row.name, slug: row.slug };
      }
      case "TOUR": {
        const row = await this.prisma.tour.findFirst({
          where: { id: productId, status: "PUBLISHED", deletedAt: null },
          select: { title: true, slug: true },
        });
        if (!row) throw Errors.notFound("Service");
        return { name: row.title, slug: row.slug };
      }
      case "CAR": {
        const row = await this.prisma.carModel.findFirst({
          where: { id: productId, status: "PUBLISHED", deletedAt: null },
          select: { brand: true, name: true, slug: true },
        });
        if (!row) throw Errors.notFound("Service");
        return { name: `${row.brand} ${row.name}`, slug: row.slug };
      }
      case "PACKAGE": {
        const row = await this.prisma.package.findFirst({
          where: { id: productId, status: "PUBLISHED", deletedAt: null },
          select: { title: true, slug: true },
        });
        if (!row) throw Errors.notFound("Service");
        return { name: row.title, slug: row.slug };
      }
      case "CONFERENCE_EVENT": {
        const row = await this.prisma.conferenceEventService.findFirst({
          where: { id: productId, status: "PUBLISHED", deletedAt: null },
          select: { name: true, slug: true },
        });
        if (!row) throw Errors.notFound("Service");
        return { name: row.name, slug: row.slug };
      }
      case "TRANSFER": {
        const row = await this.prisma.transferRate.findFirst({
          where: { id: productId, isActive: true },
          select: {
            vehicleClass: { select: { name: true } },
            origin: { select: { name: true } },
            destination: { select: { name: true } },
          },
        });
        if (!row) throw Errors.notFound("Service");
        // No public detail page exists for a transfer rate, so there is no slug to link to.
        return { name: `${row.vehicleClass.name} transfer: ${row.origin.name} → ${row.destination.name}`, slug: null };
      }
      default: {
        const exhaustiveCheck: never = productType;
        throw new Error(`Unhandled product type: ${String(exhaustiveCheck)}`);
      }
    }
  }
}

/** Keeps only plain, bounded string/number entries — the only shape this was ever meant to carry
 *  (dates, guest counts, a route label, …) — so arbitrary nested input can never reach storage. */
function sanitizeDetails(raw: Record<string, unknown> | undefined): Record<string, string> | undefined {
  if (!raw) return undefined;
  const entries = Object.entries(raw)
    .filter(
      ([key, value]) =>
        typeof key === "string" &&
        key.length > 0 &&
        key.length <= MAX_DETAIL_KEY_LENGTH &&
        (typeof value === "string" || typeof value === "number") &&
        String(value).length > 0,
    )
    .slice(0, MAX_DETAILS_ENTRIES)
    .map(([key, value]) => [key, String(value).slice(0, MAX_DETAIL_VALUE_LENGTH)] as const);
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateInquiryDto } from "./inquiries.dto";

export interface ResolvedService {
  name: string | null;
  slug: string | null;
}

@Injectable()
export class InquiriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(
    id: string,
    dto: CreateInquiryDto,
    service: ResolvedService,
    details: Record<string, string> | undefined,
    customerId: string | null,
  ) {
    return this.prisma.inquiry.create({
      data: {
        id,
        name: dto.name,
        email: dto.email?.toLowerCase() ?? null,
        phone: dto.phone,
        message: dto.message ?? "",
        productType: dto.productType ?? null,
        productId: dto.productId ?? null,
        serviceName: service.name,
        serviceSlug: service.slug,
        details: (details as Prisma.InputJsonValue | undefined) ?? Prisma.JsonNull,
        customerId,
        locale: dto.locale,
        source: dto.source,
        status: "NEW",
      },
    });
  }
}

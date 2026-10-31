import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateInquiryDto } from "./inquiries.dto";

@Injectable()
export class InquiriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(id: string, dto: CreateInquiryDto) {
    return this.prisma.inquiry.create({
      data: {
        id,
        name: dto.name,
        email: dto.email.toLowerCase(),
        phone: dto.phone ?? null,
        message: dto.message,
        productType: dto.productType ?? null,
        productId: dto.productId ?? null,
        locale: dto.locale,
        source: dto.source,
        status: "NEW",
      },
    });
  }
}

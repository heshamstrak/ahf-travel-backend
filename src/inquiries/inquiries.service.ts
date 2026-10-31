import { randomUUID } from "crypto";
import { Injectable, Logger } from "@nestjs/common";
import { MailService } from "../mail/mail.service";
import { CreateInquiryDto } from "./inquiries.dto";
import { InquiriesRepository } from "./inquiries.repository";

@Injectable()
export class InquiriesService {
  private readonly logger = new Logger("Inquiries");

  constructor(
    private readonly repo: InquiriesRepository,
    private readonly mail: MailService,
  ) {}

  async create(dto: CreateInquiryDto): Promise<{ id: string }> {
    const row = await this.repo.create(randomUUID(), dto);
    // Best-effort staff notification. A mail failure must never fail the public submission —
    // the inquiry is already saved by the time this runs.
    try {
      await this.mail.send({
        to: "inquiries@ahftravel.com",
        subject: `New inquiry from ${dto.name}`,
        text: `${dto.name} <${dto.email}>${dto.phone ? ` (${dto.phone})` : ""} via ${dto.source}:\n\n${dto.message}`,
      });
    } catch (error) {
      this.logger.warn(`Failed to send inquiry notification for ${row.id}`, error instanceof Error ? error.stack : String(error));
    }
    return { id: row.id };
  }
}

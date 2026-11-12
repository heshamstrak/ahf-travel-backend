import { Body, Controller, HttpCode, Post, Req } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { AuthedRequest, OptionalAuth } from "../auth/jwt-auth.guard";
import { CreateInquiryDto } from "./inquiries.dto";
import { InquiriesService } from "./inquiries.service";

// Generous enough for a real customer to retry a typo or send two related enquiries in a session,
// tight enough to blunt a scripted flood — a stricter, dedicated limit on top of the global default.
const INQUIRY_LIMIT = { default: { limit: 5, ttl: 60_000 } };

@Controller("inquiries")
export class InquiriesController {
  constructor(private readonly inquiries: InquiriesService) {}

  @Post()
  @OptionalAuth()
  @Throttle(INQUIRY_LIMIT)
  @HttpCode(201)
  create(@Body() dto: CreateInquiryDto, @Req() req: AuthedRequest) {
    return this.inquiries.create(dto, req.user?.id ?? null);
  }
}

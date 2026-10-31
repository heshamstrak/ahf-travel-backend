import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import { Public } from "../auth/jwt-auth.guard";
import { CreateInquiryDto } from "./inquiries.dto";
import { InquiriesService } from "./inquiries.service";

@Public()
@Controller("inquiries")
export class InquiriesController {
  constructor(private readonly inquiries: InquiriesService) {}

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateInquiryDto) {
    return this.inquiries.create(dto);
  }
}

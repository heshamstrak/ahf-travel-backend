import { Body, Controller, Get, Param, Patch, Query, UseGuards } from "@nestjs/common";
import { Role } from "@prisma/client";
import { AuthenticatedUser } from "../../auth/jwt-auth.guard";
import { CurrentUser, Roles, RolesGuard } from "../../common/authz";
import { adminActorFrom } from "../common/admin-actor";
import { ListInquiriesQuery, UpdateInquiryDto } from "./admin-inquiries.dto";
import { AdminInquiriesService } from "./admin-inquiries.service";

@Controller("admin/inquiries")
@UseGuards(RolesGuard)
@Roles(Role.ADMIN, Role.SUPPORT)
export class AdminInquiriesController {
  constructor(private readonly inquiries: AdminInquiriesService) {}

  @Get()
  list(@Query() query: ListInquiriesQuery) {
    return this.inquiries.list(query);
  }

  @Get(":id")
  get(@Param("id") id: string) {
    return this.inquiries.get(id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateInquiryDto, @CurrentUser() user: AuthenticatedUser) {
    return this.inquiries.update(id, dto, adminActorFrom(user));
  }
}

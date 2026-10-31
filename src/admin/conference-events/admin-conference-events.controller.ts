import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { Role } from "@prisma/client";
import { AuthenticatedUser } from "../../auth/jwt-auth.guard";
import { CurrentUser, Roles, RolesGuard } from "../../common/authz";
import { PageQueryDto } from "../../catalog/common/query";
import { adminActorFrom } from "../common/admin-actor";
import { SetStatusDto } from "../common/set-status.dto";
import { CreateConferenceEventServiceDto, UpdateConferenceEventServiceDto } from "./admin-conference-events.dto";
import { AdminConferenceEventsService } from "./admin-conference-events.service";

@Controller("admin/conference-events")
@UseGuards(RolesGuard)
@Roles(Role.ADMIN)
export class AdminConferenceEventsController {
  constructor(private readonly conferenceEvents: AdminConferenceEventsService) {}

  @Get()
  list(@Query() query: PageQueryDto) {
    return this.conferenceEvents.list(query);
  }

  @Get(":id")
  get(@Param("id") id: string) {
    return this.conferenceEvents.get(id);
  }

  @Post()
  create(@Body() dto: CreateConferenceEventServiceDto, @CurrentUser() user: AuthenticatedUser) {
    return this.conferenceEvents.create(dto, adminActorFrom(user));
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateConferenceEventServiceDto, @CurrentUser() user: AuthenticatedUser) {
    return this.conferenceEvents.update(id, dto, adminActorFrom(user));
  }

  @Patch(":id/status")
  setStatus(@Param("id") id: string, @Body() dto: SetStatusDto, @CurrentUser() user: AuthenticatedUser) {
    return this.conferenceEvents.setStatus(id, dto.status, adminActorFrom(user));
  }

  @Delete(":id")
  @HttpCode(204)
  remove(@Param("id") id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.conferenceEvents.remove(id, adminActorFrom(user));
  }
}

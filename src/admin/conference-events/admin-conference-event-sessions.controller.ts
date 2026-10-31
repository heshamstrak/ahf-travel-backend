import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { Role } from "@prisma/client";
import { AuthenticatedUser } from "../../auth/jwt-auth.guard";
import { CurrentUser, Roles, RolesGuard } from "../../common/authz";
import { adminActorFrom } from "../common/admin-actor";
import { CreateConferenceEventSessionDto, SetConferenceEventSessionCapacityDto, SetConferenceEventSessionStatusDto } from "./admin-conference-events.dto";
import { AdminConferenceEventSessionsService } from "./admin-conference-event-sessions.service";

@Controller("admin/conference-events/:serviceId/sessions")
@UseGuards(RolesGuard)
@Roles(Role.ADMIN)
export class AdminConferenceEventSessionsController {
  constructor(private readonly sessions: AdminConferenceEventSessionsService) {}

  @Get()
  list(@Param("serviceId") serviceId: string) {
    return this.sessions.list(serviceId);
  }

  @Get(":sessionId")
  get(@Param("serviceId") serviceId: string, @Param("sessionId") sessionId: string) {
    return this.sessions.get(serviceId, sessionId);
  }

  @Post()
  create(@Param("serviceId") serviceId: string, @Body() dto: CreateConferenceEventSessionDto, @CurrentUser() user: AuthenticatedUser) {
    return this.sessions.create(serviceId, dto, adminActorFrom(user));
  }

  @Patch(":sessionId/capacity")
  setCapacity(
    @Param("serviceId") serviceId: string,
    @Param("sessionId") sessionId: string,
    @Body() dto: SetConferenceEventSessionCapacityDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.sessions.setCapacity(serviceId, sessionId, dto.capacity, adminActorFrom(user));
  }

  @Patch(":sessionId/status")
  setStatus(
    @Param("serviceId") serviceId: string,
    @Param("sessionId") sessionId: string,
    @Body() dto: SetConferenceEventSessionStatusDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.sessions.setStatus(serviceId, sessionId, dto, adminActorFrom(user));
  }
}

import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { Role } from "@prisma/client";
import { AuthenticatedUser } from "../../auth/jwt-auth.guard";
import { CurrentUser, Roles, RolesGuard } from "../../common/authz";
import { adminActorFrom } from "../common/admin-actor";
import { CreateHeroSlideDto, SetHeroSlideActiveDto, UpdateHeroSlideDto } from "./admin-hero-slides.dto";
import { AdminHeroSlidesService } from "./admin-hero-slides.service";

@Controller("admin/hero-slides")
@UseGuards(RolesGuard)
@Roles(Role.ADMIN)
export class AdminHeroSlidesController {
  constructor(private readonly slides: AdminHeroSlidesService) {}

  @Get()
  list() {
    return this.slides.list();
  }

  @Get(":id")
  get(@Param("id") id: string) {
    return this.slides.get(id);
  }

  @Post()
  create(@Body() dto: CreateHeroSlideDto, @CurrentUser() user: AuthenticatedUser) {
    return this.slides.create(dto, adminActorFrom(user));
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateHeroSlideDto, @CurrentUser() user: AuthenticatedUser) {
    return this.slides.update(id, dto, adminActorFrom(user));
  }

  @Patch(":id/active")
  setActive(@Param("id") id: string, @Body() dto: SetHeroSlideActiveDto, @CurrentUser() user: AuthenticatedUser) {
    return this.slides.setActive(id, dto.isActive, adminActorFrom(user));
  }

  @Delete(":id")
  @HttpCode(204)
  remove(@Param("id") id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.slides.remove(id, adminActorFrom(user));
  }
}

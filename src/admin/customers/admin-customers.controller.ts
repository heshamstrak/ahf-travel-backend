import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { Role } from "@prisma/client";
import { Roles, RolesGuard } from "../../common/authz";
import { ListCustomersQuery } from "./admin-customers.dto";
import { AdminCustomersService } from "./admin-customers.service";

@Controller("admin/customers")
@UseGuards(RolesGuard)
@Roles(Role.ADMIN, Role.SUPPORT)
export class AdminCustomersController {
  constructor(private readonly customers: AdminCustomersService) {}

  @Get()
  list(@Query() query: ListCustomersQuery) {
    return this.customers.list(query);
  }

  @Get(":id")
  get(@Param("id") id: string) {
    return this.customers.get(id);
  }
}

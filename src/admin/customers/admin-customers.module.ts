import { Module } from "@nestjs/common";
import { BookingsModule } from "../../bookings/bookings.module";
import { AdminCustomersController } from "./admin-customers.controller";
import { AdminCustomersService } from "./admin-customers.service";

@Module({
  imports: [BookingsModule],
  controllers: [AdminCustomersController],
  providers: [AdminCustomersService],
})
export class AdminCustomersModule {}

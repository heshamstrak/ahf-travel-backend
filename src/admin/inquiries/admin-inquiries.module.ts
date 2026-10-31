import { Module } from "@nestjs/common";
import { AdminInquiriesController } from "./admin-inquiries.controller";
import { AdminInquiriesService } from "./admin-inquiries.service";

@Module({
  controllers: [AdminInquiriesController],
  providers: [AdminInquiriesService],
})
export class AdminInquiriesModule {}

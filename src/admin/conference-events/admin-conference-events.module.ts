import { Module } from "@nestjs/common";
import { CatalogCommonModule } from "../../catalog/common/catalog-common.module";
import { AdminConferenceEventsController } from "./admin-conference-events.controller";
import { AdminConferenceEventsService } from "./admin-conference-events.service";
import { AdminConferenceEventSessionsController } from "./admin-conference-event-sessions.controller";
import { AdminConferenceEventSessionsService } from "./admin-conference-event-sessions.service";

@Module({
  imports: [CatalogCommonModule],
  controllers: [AdminConferenceEventsController, AdminConferenceEventSessionsController],
  providers: [AdminConferenceEventsService, AdminConferenceEventSessionsService],
})
export class AdminConferenceEventsModule {}

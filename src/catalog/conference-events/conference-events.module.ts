import { Module } from "@nestjs/common";
import { CatalogCommonModule } from "../common/catalog-common.module";
import { ConferenceEventsController } from "./conference-events.controller";
import { ConferenceEventsRepository } from "./conference-events.repository";
import { ConferenceEventsService } from "./conference-events.service";

@Module({
  imports: [CatalogCommonModule],
  controllers: [ConferenceEventsController],
  providers: [ConferenceEventsRepository, ConferenceEventsService],
})
export class ConferenceEventsModule {}

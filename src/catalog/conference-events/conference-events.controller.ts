import { Controller, Get, Param, Query } from "@nestjs/common";
import { Public } from "../../auth/jwt-auth.guard";
import { parseIdOrSlug } from "../common/identifiers";
import { ConferenceEventSessionsQuery, ListConferenceEventsQuery } from "./conference-events.dto";
import { ConferenceEventsService } from "./conference-events.service";

@Public()
@Controller("conference-events")
export class ConferenceEventsController {
  constructor(private readonly conferenceEvents: ConferenceEventsService) {}

  @Get()
  list(@Query() query: ListConferenceEventsQuery) {
    return this.conferenceEvents.list(query);
  }

  @Get(":idOrSlug")
  detail(@Param("idOrSlug") idOrSlug: string) {
    return this.conferenceEvents.detail(parseIdOrSlug(idOrSlug));
  }

  @Get(":idOrSlug/sessions")
  sessions(@Param("idOrSlug") idOrSlug: string, @Query() query: ConferenceEventSessionsQuery) {
    return this.conferenceEvents.sessions(parseIdOrSlug(idOrSlug), query);
  }
}

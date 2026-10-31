import { Transform } from "class-transformer";
import { IsOptional, Matches } from "class-validator";
import { PageQueryDto, toTrimmed } from "../common/query";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export class ListConferenceEventsQuery extends PageQueryDto {
  @IsOptional()
  @Transform(toTrimmed)
  venue?: string;
}

export class ConferenceEventSessionsQuery {
  @Matches(DATE, { message: "must be a date (YYYY-MM-DD)" })
  from!: string;

  @Matches(DATE, { message: "must be a date (YYYY-MM-DD)" })
  to!: string;
}

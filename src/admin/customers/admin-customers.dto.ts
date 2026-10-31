import { Transform } from "class-transformer";
import { IsOptional, IsString, Length } from "class-validator";
import { PageQueryDto, toTrimmed } from "../../catalog/common/query";

export class ListCustomersQuery extends PageQueryDto {
  /** Matches against name or email, case-insensitive. */
  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 120)
  search?: string;
}

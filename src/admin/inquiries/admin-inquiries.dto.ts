import { IsIn, IsOptional, IsString, IsUUID, Length } from "class-validator";
import { PageQueryDto } from "../../catalog/common/query";

const INQUIRY_STATUSES = ["NEW", "CONTACTED", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const;

export class ListInquiriesQuery extends PageQueryDto {
  @IsOptional()
  @IsIn(INQUIRY_STATUSES)
  status?: (typeof INQUIRY_STATUSES)[number];
}

export class UpdateInquiryDto {
  @IsOptional()
  @IsIn(INQUIRY_STATUSES)
  status?: (typeof INQUIRY_STATUSES)[number];

  @IsOptional()
  @IsString()
  @Length(0, 4000)
  internalNotes?: string;

  @IsOptional()
  @IsUUID()
  assignedToId?: string;
}

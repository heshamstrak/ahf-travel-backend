import { Transform } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, Length, Matches, Min, ValidateIf } from "class-validator";
import { toInt, toNumber, toTrimmed } from "../../catalog/common/query";

const PRICING_MODES = ["FIXED_PRICE", "CONTACT_FOR_PRICE"] as const;
export type PricingModeCode = (typeof PRICING_MODES)[number];

export class CreateConferenceEventServiceDto {
  @Transform(toTrimmed)
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: "must be a lowercase slug" })
  @Length(1, 120)
  slug!: string;

  @IsString()
  @Length(1, 200)
  name!: string;

  @IsString()
  description!: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 200)
  venue?: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 200)
  organizerName?: string;

  @IsIn(PRICING_MODES)
  pricingMode!: PricingModeCode;

  /** Required when pricingMode is FIXED_PRICE; ignored (and never stored as a misleading price)
   *  otherwise — enforced in the service, not here, since it depends on another field's value. */
  @ValidateIf((o: CreateConferenceEventServiceDto) => o.pricingMode === "FIXED_PRICE")
  @Transform(toNumber)
  basePrice?: number;

  @ValidateIf((o: CreateConferenceEventServiceDto) => o.pricingMode === "FIXED_PRICE")
  @Transform(toTrimmed)
  @Length(3, 3)
  currency?: string;
}

export class UpdateConferenceEventServiceDto {
  @IsOptional()
  @IsString()
  @Length(1, 200)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 200)
  venue?: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 200)
  organizerName?: string;

  @IsOptional()
  @IsIn(PRICING_MODES)
  pricingMode?: PricingModeCode;

  @IsOptional()
  @Transform(toNumber)
  basePrice?: number;

  @IsOptional()
  @Transform(toTrimmed)
  @Length(3, 3)
  currency?: string;
}

export class CreateConferenceEventSessionDto {
  @IsString()
  startsAt!: string; // ISO 8601 timestamp

  @Transform(toInt)
  @IsInt()
  @Min(1)
  capacity!: number;

  @IsOptional()
  @Transform(toNumber)
  priceOverride?: number;

  @IsOptional()
  @Transform(toTrimmed)
  @Length(3, 3)
  overrideCurrency?: string;
}

export class SetConferenceEventSessionCapacityDto {
  @Transform(toInt)
  @IsInt()
  @Min(0)
  capacity!: number;
}

const SESSION_STATUSES = ["OPEN", "CLOSED", "CANCELLED"] as const;
export class SetConferenceEventSessionStatusDto {
  @IsIn(SESSION_STATUSES)
  status!: (typeof SESSION_STATUSES)[number];
}


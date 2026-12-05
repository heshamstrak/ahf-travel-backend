import { Transform } from "class-transformer";
import { IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString, Length, Max, Min } from "class-validator";
import { toBoolean, toInt, toNumber, toTrimmed } from "../../catalog/common/query";

const MEDIA_TYPES = ["IMAGE", "VIDEO"] as const;
// A small allowlist, not a free-form CSS value — this is interpolated into a style attribute.
const OBJECT_POSITIONS = [
  "center center",
  "top center",
  "bottom center",
  "center left",
  "center right",
  "top left",
  "top right",
  "bottom left",
  "bottom right",
] as const;

export class CreateHeroSlideDto {
  @IsOptional()
  @IsIn(MEDIA_TYPES)
  mediaType?: (typeof MEDIA_TYPES)[number];

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 120)
  badgeEn?: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 120)
  badgeAr?: string;

  @IsString()
  @Length(1, 200)
  titleEn!: string;

  @IsOptional()
  @IsString()
  @Length(1, 200)
  titleAr?: string;

  @IsOptional()
  @IsString()
  descriptionEn?: string;

  @IsOptional()
  @IsString()
  descriptionAr?: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 60)
  ctaTextEn?: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 60)
  ctaTextAr?: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 512)
  ctaUrl?: string;

  @IsOptional()
  @Transform(toNumber)
  @IsNumber()
  @Min(0)
  @Max(1)
  overlayOpacity?: number;

  @IsOptional()
  @IsIn(OBJECT_POSITIONS)
  objectPosition?: (typeof OBJECT_POSITIONS)[number];

  @IsOptional()
  @Transform(toInt)
  @IsInt()
  @Min(1000)
  @Max(60_000)
  durationMs?: number;

  @IsOptional()
  @Transform(toInt)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateHeroSlideDto {
  @IsOptional()
  @IsIn(MEDIA_TYPES)
  mediaType?: (typeof MEDIA_TYPES)[number];

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 120)
  badgeEn?: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 120)
  badgeAr?: string;

  @IsOptional()
  @IsString()
  @Length(1, 200)
  titleEn?: string;

  @IsOptional()
  @IsString()
  @Length(1, 200)
  titleAr?: string;

  @IsOptional()
  @IsString()
  descriptionEn?: string;

  @IsOptional()
  @IsString()
  descriptionAr?: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 60)
  ctaTextEn?: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 60)
  ctaTextAr?: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 512)
  ctaUrl?: string;

  @IsOptional()
  @Transform(toNumber)
  @IsNumber()
  @Min(0)
  @Max(1)
  overlayOpacity?: number;

  @IsOptional()
  @IsIn(OBJECT_POSITIONS)
  objectPosition?: (typeof OBJECT_POSITIONS)[number];

  @IsOptional()
  @Transform(toInt)
  @IsInt()
  @Min(1000)
  @Max(60_000)
  durationMs?: number;

  @IsOptional()
  @Transform(toInt)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  isActive?: boolean;
}

export class SetHeroSlideActiveDto {
  @Transform(toBoolean)
  @IsBoolean()
  isActive!: boolean;
}

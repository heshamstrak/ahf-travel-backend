import { Transform } from "class-transformer";
import { Equals, IsBoolean, IsIn, IsInt, IsOptional, IsString, IsUUID, IsUrl, Length, Min } from "class-validator";
import { toBoolean, toInt, toTrimmed } from "../../catalog/common/query";

/** Every owner type Media supports except PAYMENT_PROOF: that one is created only by the payments
 *  module's own InstaPay submission flow, never through this general admin upload endpoint. */
export const PUBLIC_MEDIA_OWNER_TYPES = [
  "DESTINATION",
  "HOTEL",
  "ROOM",
  "TOUR",
  "CAR_MODEL",
  "TRANSFER_VEHICLE_CLASS",
  "PACKAGE",
  "SITE_BRANDING",
  "HERO_SLIDE_DESKTOP",
  "HERO_SLIDE_MOBILE",
  "HERO_SLIDE_POSTER",
] as const;
/** Desktop/mobile hero-slide media may be a video — every other owner type (including the poster
 *  slot, which is always a still frame) stays image-only. */
export const VIDEO_CAPABLE_OWNER_TYPES: readonly PublicMediaOwnerType[] = ["HERO_SLIDE_DESKTOP", "HERO_SLIDE_MOBILE"];
export type PublicMediaOwnerType = (typeof PUBLIC_MEDIA_OWNER_TYPES)[number];

export class ListMediaQuery {
  @IsIn(PUBLIC_MEDIA_OWNER_TYPES)
  ownerType!: PublicMediaOwnerType;

  @IsUUID()
  ownerId!: string;
}

export class UploadMediaDto {
  @IsIn(PUBLIC_MEDIA_OWNER_TYPES)
  ownerType!: PublicMediaOwnerType;

  @IsUUID()
  ownerId!: string;

  @IsOptional()
  @Length(1, 255)
  altText?: string;

  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  isCover?: boolean;
}

export class ImportMediaFromUrlDto {
  @IsIn(PUBLIC_MEDIA_OWNER_TYPES)
  ownerType!: PublicMediaOwnerType;

  @IsUUID()
  ownerId!: string;

  @Transform(toTrimmed)
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @Length(1, 2048)
  url!: string;

  @Length(1, 255)
  altText!: string;

  /** Who to credit and under what terms — required, never defaulted, so a row can never be
   *  imported without a human having actually typed a real answer. */
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 255)
  attribution!: string;

  @Transform(toTrimmed)
  @IsString()
  @Length(1, 40)
  licenseCode!: string;

  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  isCover?: boolean;

  /** The admin's explicit, typed confirmation that this specific image is cleared for use here —
   *  the one checkbox this whole feature exists to make meaningful. Must be exactly `true`; there
   *  is no default, so omitting it (not just leaving it `false`) also fails validation. */
  @Transform(toBoolean)
  @Equals(true, { message: "you must confirm you have the right to use this image" })
  confirmedUsageRights!: boolean;
}

export class UpdateMediaDto {
  @IsOptional()
  @Length(1, 255)
  altText?: string;

  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  isCover?: boolean;

  @IsOptional()
  @Transform(toInt)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

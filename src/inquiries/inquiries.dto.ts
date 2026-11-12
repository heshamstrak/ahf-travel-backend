import { Transform } from "class-transformer";
import { IsEmail, IsIn, IsObject, IsOptional, IsString, IsUUID, Length } from "class-validator";
import { toTrimmed } from "../catalog/common/query";

export const PRODUCT_TYPES = ["HOTEL", "TOUR", "CAR", "TRANSFER", "PACKAGE", "CONFERENCE_EVENT"] as const;
const LOCALES = ["en", "ar"] as const;
const SOURCES = ["contact_form", "product_detail"] as const;

/**
 * Public contact-form / "Request a Quote" submission. Guests may submit without an account.
 * When productType + productId are both given, the service they reference is resolved and
 * validated server-side (exists, published/active) before the inquiry is ever saved — see
 * InquiriesService.resolveService. serviceName/serviceSlug are never accepted from the client.
 */
export class CreateInquiryDto {
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 120)
  name!: string;

  @Transform(toTrimmed)
  @IsString()
  @Length(3, 40)
  phone!: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsEmail()
  @Length(1, 200)
  email?: string;

  @IsOptional()
  @IsString()
  @Length(0, 4000)
  message?: string;

  @IsOptional()
  @IsIn(PRODUCT_TYPES)
  productType?: (typeof PRODUCT_TYPES)[number];

  @IsOptional()
  @IsUUID()
  productId?: string;

  /** Free-form label→value context (dates, guest/passenger counts, route, …) shown next to the
   *  message in the admin view. Only plain string values survive — see
   *  InquiriesService.sanitizeDetails — so this can never carry anything but display text. */
  @IsOptional()
  @IsObject()
  details?: Record<string, unknown>;

  @IsIn(LOCALES)
  locale!: (typeof LOCALES)[number];

  @IsIn(SOURCES)
  source!: (typeof SOURCES)[number];
}

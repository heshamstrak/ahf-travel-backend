import { Transform } from "class-transformer";
import { IsEmail, IsIn, IsOptional, IsString, IsUUID, Length } from "class-validator";
import { toTrimmed } from "../catalog/common/query";

const PRODUCT_TYPES = ["HOTEL", "TOUR", "CAR", "TRANSFER", "PACKAGE", "CONFERENCE_EVENT"] as const;
const LOCALES = ["en", "ar"] as const;
const SOURCES = ["contact_form", "product_detail"] as const;

/**
 * Public contact-form / "Request a Quote" submission. productId is accepted but never validated
 * against a product table here — see schema.prisma's comment on Inquiry.productId — so a garbage
 * or spam submission can never 500.
 */
export class CreateInquiryDto {
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 120)
  name!: string;

  @Transform(toTrimmed)
  @IsEmail()
  @Length(1, 200)
  email!: string;

  @IsOptional()
  @Transform(toTrimmed)
  @IsString()
  @Length(1, 40)
  phone?: string;

  @IsString()
  @Length(1, 4000)
  message!: string;

  @IsOptional()
  @IsIn(PRODUCT_TYPES)
  productType?: (typeof PRODUCT_TYPES)[number];

  @IsOptional()
  @IsUUID()
  productId?: string;

  @IsIn(LOCALES)
  locale!: (typeof LOCALES)[number];

  @IsIn(SOURCES)
  source!: (typeof SOURCES)[number];
}

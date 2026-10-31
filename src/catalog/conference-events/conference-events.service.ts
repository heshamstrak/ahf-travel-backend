import { Injectable } from "@nestjs/common";
import { businessDate, pastDateMessage } from "../../common/business-date";
import { Clock } from "../../common/clock";
import { Errors, FieldError, validationFailed } from "../../common/errors";
import { IdOrSlug } from "../common/identifiers";
import { MediaReader, PublicImage } from "../common/media";
import { moneyAmount } from "../common/money";
import { isValidIsoDate, nightsBetween, Page, toPage, utcDate } from "../common/query";
import { ConferenceEventSessionsQuery, ListConferenceEventsQuery } from "./conference-events.dto";
import { ConferenceEventsRepository } from "./conference-events.repository";

export const MAX_SESSION_WINDOW_DAYS = 365;

export interface ConferenceEventSummary {
  id: string;
  slug: string;
  name: string;
  venue: string | null;
  organizerName: string | null;
  pricingMode: "FIXED_PRICE" | "CONTACT_FOR_PRICE";
  startingPrice: { amount: string; currency: string } | null;
  nextSession: string | null;
  image: PublicImage | null;
}

export interface ConferenceEventDetail extends Omit<ConferenceEventSummary, "image" | "nextSession"> {
  description: string;
  images: PublicImage[];
}

export interface ConferenceEventSessionOffer {
  id: string;
  startsAt: string;
  remainingSeats: number;
  priceOverride: { amount: string; currency: string } | null;
}

@Injectable()
export class ConferenceEventsService {
  constructor(
    private readonly repo: ConferenceEventsRepository,
    private readonly media: MediaReader,
    private readonly clock: Clock,
  ) {}

  async list(query: ListConferenceEventsQuery): Promise<Page<ConferenceEventSummary>> {
    const { rows, total } = await this.repo.list({ venue: query.venue, page: query.page, pageSize: query.pageSize });
    const covers = await this.media.coversByOwner(
      "CONFERENCE_EVENT",
      rows.map((row) => row.id),
    );
    const items = rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      venue: row.venue,
      organizerName: row.organizerName,
      pricingMode: row.pricingMode,
      startingPrice: row.pricingMode === "FIXED_PRICE" ? { amount: moneyAmount(row.basePrice) as string, currency: row.currency ?? "EGP" } : null,
      nextSession: row.sessions[0]?.startsAt.toISOString() ?? null,
      image: covers.get(row.id) ?? null,
    }));
    return toPage(items, query, total);
  }

  async detail(key: IdOrSlug): Promise<ConferenceEventDetail> {
    const row = await this.repo.findPublic(key);
    if (!row) throw Errors.notFound("Conference or event");
    const images = (await this.media.galleriesByOwner("CONFERENCE_EVENT", [row.id])).get(row.id) ?? [];
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      venue: row.venue,
      organizerName: row.organizerName,
      pricingMode: row.pricingMode,
      startingPrice: row.pricingMode === "FIXED_PRICE" ? { amount: moneyAmount(row.basePrice) as string, currency: row.currency ?? "EGP" } : null,
      description: row.description,
      images,
    };
  }

  async sessions(key: IdOrSlug, query: ConferenceEventSessionsQuery): Promise<ConferenceEventSessionOffer[]> {
    const from = this.parseDay(query.from, "from");
    const to = this.parseDay(query.to, "to");
    const days = nightsBetween(from, to) + 1;
    const errors: FieldError[] = [];
    if (days < 1) errors.push({ field: "to", message: "must be on or after from" });
    const past = pastDateMessage(query.from, businessDate(this.clock.now()));
    if (past) errors.push({ field: "from", message: past });
    if (days > MAX_SESSION_WINDOW_DAYS) errors.push({ field: "to", message: `window cannot exceed ${MAX_SESSION_WINDOW_DAYS} days` });
    if (errors.length > 0) throw validationFailed(errors);

    const service = await this.repo.findPublicId(key);
    if (!service) throw Errors.notFound("Conference or event");
    const rows = await this.repo.sessionsIn(service.id, from, to);
    return rows.map((row) => ({
      id: row.id,
      startsAt: row.startsAt.toISOString(),
      remainingSeats: Math.max(0, row.capacity - row.bookedSeats - row.heldSeats),
      priceOverride: row.priceOverride ? { amount: moneyAmount(row.priceOverride) as string, currency: row.overrideCurrency ?? "EGP" } : null,
    }));
  }

  private parseDay(value: string, field: string): Date {
    if (!isValidIsoDate(value)) throw validationFailed([{ field, message: "must be a real calendar date" }]);
    return utcDate(value);
  }
}

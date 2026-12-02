import { PrismaClient } from "@prisma/client";
import { seedHotelCatalog } from "./run";
import { importApprovedImages } from "./images";
import { APPROVED_IMAGES } from "./approved-images";

/**
 * Dedicated CLI for the verified hotel catalog import — deliberately separate from `prisma db seed`
 * (`prisma/seed/index.ts`), which only ever seeds demo/RBAC fixtures. This never runs on app
 * startup or as part of that seed; it is invoked by hand. See SOURCES.md for what's actually in it.
 *
 * Usage (run from backend/):
 *   npx ts-node --transpile-only prisma/seed/hotel-catalog/cli.ts --dry-run
 *   npx ts-node --transpile-only prisma/seed/hotel-catalog/cli.ts --update
 *   npx ts-node --transpile-only prisma/seed/hotel-catalog/cli.ts --update --only=four-seasons-cairo,calimera-blend-paradise-resort
 *
 * Image import is a separate mode (`--images`), kept independent of hotel/room seeding so running
 * one never silently re-triggers the other:
 *   npx ts-node --transpile-only prisma/seed/hotel-catalog/cli.ts --images --dry-run
 *   npx ts-node --transpile-only prisma/seed/hotel-catalog/cli.ts --images
 */
async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const update = args.includes("--update");
  const images = args.includes("--images");
  const onlyArg = args.find((a) => a.startsWith("--only="));
  const only = onlyArg ? onlyArg.slice("--only=".length).split(",").filter(Boolean) : undefined;

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  console.log(`Hotel catalog import against database "${new URL(url).pathname.replace(/^\//, "")}"`);
  console.log(
    `mode: ${images ? "IMAGES" : "CATALOG"} ${dryRun ? "DRY RUN (no writes)" : "WRITE"}${update ? ", --update (will touch existing hotels)" : ""}${only ? `, --only=${only.join(",")}` : ""}`,
  );

  const prisma = new PrismaClient();
  try {
    if (images) {
      const candidates = only && only.length > 0 ? APPROVED_IMAGES.filter((c) => only.includes(c.hotelSlug)) : APPROVED_IMAGES;
      const summary = await importApprovedImages(prisma, candidates, dryRun);
      console.log("\n--- Image import summary ---");
      console.log(`Imported:        ${summary.imported.length}`, summary.imported);
      console.log(`Skipped (exists): ${summary.skippedExisting.length}`, summary.skippedExisting);
      if (summary.errors.length > 0) {
        console.log(`Errors:          ${summary.errors.length}`, summary.errors);
        process.exitCode = 1;
      }
      return;
    }

    const summary = await seedHotelCatalog(prisma, { dryRun, update, only });
    console.log("\n--- Summary ---");
    console.log(`Hotels created:   ${summary.hotelsCreated.length}`, summary.hotelsCreated);
    console.log(`Hotels updated:   ${summary.hotelsUpdated.length}`, summary.hotelsUpdated);
    console.log(`Hotels skipped:   ${summary.hotelsSkipped.length}`, summary.hotelsSkipped);
    console.log(`Rooms created/updated: ${summary.roomsCreated.length}`, summary.roomsCreated);
    console.log(`Rooms skipped:    ${summary.roomsSkipped.length}`, summary.roomsSkipped);
    console.log(`Rooms archived:   ${summary.archivedStaleRooms.length}`, summary.archivedStaleRooms);
    if (summary.errors.length > 0) {
      console.log(`Errors:           ${summary.errors.length}`, summary.errors);
      process.exitCode = 1;
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

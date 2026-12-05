import { Module } from "@nestjs/common";
import { CatalogCommonModule } from "../../catalog/common/catalog-common.module";
import { AdminHeroSlidesController } from "./admin-hero-slides.controller";
import { AdminHeroSlidesService } from "./admin-hero-slides.service";

@Module({
  imports: [CatalogCommonModule],
  controllers: [AdminHeroSlidesController],
  providers: [AdminHeroSlidesService],
  exports: [AdminHeroSlidesService],
})
export class AdminHeroSlidesModule {}

import { Module } from "@nestjs/common";
import { CatalogCommonModule } from "../common/catalog-common.module";
import { HeroSlidesController } from "./hero-slides.controller";
import { HeroSlidesService } from "./hero-slides.service";

@Module({
  imports: [CatalogCommonModule],
  controllers: [HeroSlidesController],
  providers: [HeroSlidesService],
})
export class HeroSlidesModule {}

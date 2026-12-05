import { Controller, Get } from "@nestjs/common";
import { Public } from "../../auth/jwt-auth.guard";
import { HeroSlidesService } from "./hero-slides.service";

@Public()
@Controller("hero-slides")
export class HeroSlidesController {
  constructor(private readonly slides: HeroSlidesService) {}

  @Get()
  list() {
    return this.slides.list();
  }
}

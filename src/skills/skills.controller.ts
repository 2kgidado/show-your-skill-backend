import { Controller, Post, Body, Get, UseGuards, Req, BadRequestException } from "@nestjs/common";
import { SkillsService } from "./skills.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller('skills')
export class SkillsController {
  constructor(private readonly skillsService: SkillsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() body: any, @Req() req: any) {
    const userId = req && req.user ? (req.user.user_id || req.user.id) : undefined;
    if (!userId) {
      throw new BadRequestException("Authenticated user ID is missing.");
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new BadRequestException("Invalid skill payload.");
    }
    return this.skillsService.createSkill({
      ...body,
      user_id: userId,
    });
  }

  @Get()
  async findAll() {
    return this.skillsService.findAll();
  }
}

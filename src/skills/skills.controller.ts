import { Controller, Post, Body, Get, Delete, Param, UseGuards, Req } from '@nestjs/common';
import { SkillsService } from './skills.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('skills')
export class SkillsController {
  constructor(private readonly skillsService: SkillsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() body: any, @Req() req: any) {
    return this.skillsService.createSkill({
      ...body,
      user_id: req.user.user_id || req.user.id,
    });
  }

  @Get()
  async findAll() {
    return this.skillsService.findAll();
  }
}

import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SkillsService {
  constructor(private prisma: PrismaService) {}

  async createSkill(data: any) {
    try {
      return await this.prisma.user_skills.create({
        data: {
          user_id: data.user_id,
          skill_id: data.skill_id || data.category_id,
          skill_level: data.skill_level || 'Intermediate',
        },
      });
    } catch (error: any) {
      throw new BadRequestException(error?.message || 'Failed to create skill.');
    }
  }

  async findAll() {
    return this.prisma.user_skills.findMany();
  }
}

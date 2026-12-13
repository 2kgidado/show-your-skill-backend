
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SkillsService {
  constructor(private readonly prisma: PrismaService) {}

  async createSkill(data: any) {
    const userId = data?.user_id;
    const skillId = data?.skill_id || data?.category_id;
    const skillLevel = data?.skill_level || 'Intermediate';

    if (!userId) {
      throw new BadRequestException('Ba a sami ID na mai amfani ba.');
    }

    if (!skillId) {
      throw new BadRequestException('Ana bukatar skill_id ko category_id.');
    }

    const skillExists = await this.prisma.skills.findUnique({
      where: { skill_id: skillId },
      select: { skill_id: true },
    });

    if (!skillExists) {
      throw new NotFoundException('Ba a sami wannan ƙwarewar (skill) ba.');
    }

    const duplicate = await this.prisma.user_skills.findFirst({
      where: {
        user_id: userId,
        skill_id: skillId,
      },
      select: { user_id: true },
    });

    if (duplicate) {
      throw new ConflictException('Ka riga ka ƙara wannan ƙwarewar.');
    }

    try {
      const userSkill = await this.prisma.user_skills.create({
        data: {
          user_id: userId,
          skill_id: skillId,
          skill_level: skillLevel,
        },
        include: {
          skills: true,
          users: {
            select: {
              user_id: true,
              username: true,
            },
          },
        },
      });

      return {
        message: 'An ƙara ƙwarewa cikin nasara.',
        userSkill,
      };
    } catch (error: any) {
      throw new BadRequestException(error?.message || 'An kasa ƙara ƙwarewa.');
    }
  }

  async findAll() {
    const skills = await this.prisma.user_skills.findMany({
      include: {
        skills: true,
        users: {
          select: {
            user_id: true,
            username: true,
          },
        },
      },
    });

    return {
      count: skills.length,
      skills,
    };
  }
}
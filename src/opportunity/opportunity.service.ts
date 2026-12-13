import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OpportunityService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters?: { type?: string; status?: string; isRemote?: string }) {
    const where: any = {};
    where.status = filters && filters.status ? filters.status : 'Open';
    if (filters && filters.type) { where.opportunity_type = filters.type; }
    if (filters && filters.isRemote === 'true') { where.is_remote = true; }
    else if (filters && filters.isRemote === 'false') { where.is_remote = false; }
    return this.prisma.opportunities.findMany({ where, orderBy: { created_at: 'desc' } });
  }

  async findOne(opportunityId: string) {
    const opp = await this.prisma.opportunities.findUnique({ where: { opportunity_id: opportunityId } });
    if (!opp) { throw new NotFoundException('Opportunity not found.'); }
    return opp;
  }

  async create(userId: string, dto: any) {
    if (!userId) { throw new BadRequestException('Missing userId in token.'); }
    if (!dto || !dto.title || !dto.description || !dto.opportunity_type) {
      throw new BadRequestException('title, description, and opportunity_type are required.');
    }
    return this.prisma.opportunities.create({
      data: {
        created_by: userId,
        title: dto.title,
        description: dto.description,
        opportunity_type: dto.opportunity_type,
        category_id: dto.category_id || null,
        country_id: dto.country_id || null,
        city: dto.city || null,
        is_remote: Boolean(dto.is_remote),
        requirements: dto.requirements || null,
        deadline: dto.deadline ? new Date(dto.deadline) : null,
        status: dto.status || 'Open',
      },
    });
  }
}
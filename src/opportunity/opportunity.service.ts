import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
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


  async apply(opportunityId: string, userId: string, dto: any) {
    if (!userId) { throw new BadRequestException("Missing userId in token."); }
    const opp = await this.prisma.opportunities.findUnique({ where: { opportunity_id: opportunityId } });
    if (!opp) { throw new NotFoundException("Ba a sami wannan opportunity din ba."); }
    if (opp.status !== "Open") { throw new BadRequestException("Wannan opportunity ba a bude yake ba a yanzu."); }
    if (opp.created_by === userId) { throw new BadRequestException("Ba za ka iya yin apply a kan opportunity din da kai ka kirkira ba."); }
    const existing = await this.prisma.applications.findUnique({ where: { opportunity_id_applicant_id: { opportunity_id: opportunityId, applicant_id: userId } } });
    if (existing) { throw new ConflictException("Ka riga ka yi apply a kan wannan opportunity din."); }
    const application = await this.prisma.applications.create({ data: { opportunity_id: opportunityId, applicant_id: userId, cover_message: dto && dto.cover_message ? dto.cover_message : null, portfolio_url: dto && dto.portfolio_url ? dto.portfolio_url : null, resume_url: dto && dto.resume_url ? dto.resume_url : null, status: "Pending" } });
    return { message: "An tura application dinka cikin nasara.", application };
  }
}


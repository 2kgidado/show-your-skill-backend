import { Injectable, ForbiddenException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UniversitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(ownerUserId: string, body: any) {
    if (!ownerUserId) throw new BadRequestException('Authenticated user ID is required');
    if (!body?.organization_name) throw new BadRequestException('organization_name is required');
    return this.prisma.organizations.create({
      data: {
        owner_user_id: ownerUserId,
        organization_name: String(body.organization_name).trim(),
        organization_type: 'University',
        logo_url: body.logo_url || null,
        description: body.description || null,
        country_id: body.country_id || null,
        city_id: body.city_id || null,
        website_url: body.website_url || null,
        contact_email: body.contact_email || null,
        verification_status: 'Pending',
        status: 'Active',
      },
    });
  }

  async findAll(query?: { q?: string; verified?: string }) {
    const where: any = { organization_type: 'University', status: 'Active' };
    if (query?.verified === 'true') where.verification_status = 'Verified';
    if (query?.q && query.q.trim()) {
      const term = query.q.trim();
      where.OR = [
        { organization_name: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      ];
    }
    const universities = await this.prisma.organizations.findMany({
      where,
      include: { cities: true, countries: true },
      orderBy: [{ verification_status: 'desc' }, { created_at: 'desc' }],
    });
    return Promise.all(
      universities.map(async (u) => {
        const [scholarshipsCount, admissionVideosCount] = await Promise.all([
          this.prisma.opportunities.count({ where: { created_by: u.owner_user_id, opportunity_type: 'Scholarship', status: 'Open' } }),
          this.prisma.posts.count({ where: { user_id: u.owner_user_id, status: 'Active' } }),
        ]);
        return { ...u, is_verified: u.verification_status === 'Verified', scholarships_count: scholarshipsCount, admission_videos_count: admissionVideosCount };
      }),
    );
  }

  async findOne(id: string) {
    const uni = await this.prisma.organizations.findFirst({ where: { organization_id: id, organization_type: 'University' }, include: { cities: true, countries: true } });
    if (!uni) throw new NotFoundException('University not found');
    const [admissionVideos, scholarships] = await Promise.all([
      this.prisma.posts.findMany({ where: { user_id: uni.owner_user_id, status: 'Active' }, orderBy: { created_at: 'desc' }, take: 20 }),
      this.prisma.opportunities.findMany({ where: { created_by: uni.owner_user_id, opportunity_type: 'Scholarship' }, orderBy: { created_at: 'desc' } }),
    ]);
    return { ...uni, is_verified: uni.verification_status === 'Verified', admission_videos: admissionVideos, scholarships };
  }

  async verify(id: string, actorUserId?: string) {
    const uni = await this.prisma.organizations.findFirst({ where: { organization_id: id, organization_type: 'University' } });
    if (!uni) throw new NotFoundException('University not found');
    if (!actorUserId || (uni.owner_user_id && uni.owner_user_id !== actorUserId)) {
      throw new ForbiddenException('You are not authorized to verify this university');
    }
    return this.prisma.organizations.update({ where: { organization_id: id }, data: { verification_status: 'Verified', updated_at: new Date() } });
  }
}
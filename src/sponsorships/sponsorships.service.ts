import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SponsorshipsService {
  constructor(private readonly prisma: PrismaService) {}

  async createInquiry(sponsorId: string, dto: any) {
    if (!dto?.title) throw new BadRequestException('Ana bukatar title na sponsorship.');
    if (!dto?.recipient_user_id && !dto?.recipient_organization_id && !dto?.recipient_event_id) {
      throw new BadRequestException('Ana bukatar recipient_user_id, recipient_organization_id, ko recipient_event_id.');
    }
    const sponsorship = await (this.prisma as any).sponsorships.create({
      data: {
        sponsor_id: sponsorId,
        recipient_user_id: dto.recipient_user_id || null,
        recipient_organization_id: dto.recipient_organization_id || null,
        recipient_event_id: dto.recipient_event_id || null,
        title: dto.title,
        description: dto.description || null,
        sponsorship_type: dto.sponsorship_type || 'Financial',
        amount: dto.amount !== undefined ? dto.amount : null,
        currency_code: dto.currency_code || 'USD',
        start_date: dto.start_date ? new Date(dto.start_date) : null,
        end_date: dto.end_date ? new Date(dto.end_date) : null,
        status: 'Proposed',
      },
    });
    return { message: 'An tura tayin sponsorship cikin nasara.', sponsorship };
  }

  async getSent(userId: string) { return (this.prisma as any).sponsorships.findMany({ where: { sponsor_id: userId }, orderBy: { created_at: 'desc' } }); }
  async getReceived(userId: string) { return (this.prisma as any).sponsorships.findMany({ where: { recipient_user_id: userId }, orderBy: { created_at: 'desc' } }); }

  async updateStatus(userId: string, sponsorshipId: string, status: string) {
    const allowed = ['Proposed','Pending','Active','Completed','Cancelled'];
    if (!allowed.includes(status)) throw new BadRequestException('Status bai dace ba.');
    const item = await (this.prisma as any).sponsorships.findUnique({ where: { sponsorship_id: sponsorshipId } });
    if (!item) throw new NotFoundException('Ba a samu sponsorship ba.');
    if (item.sponsor_id !== userId && item.recipient_user_id !== userId) throw new ForbiddenException('Ba ka da izinin canza wannan sponsorship.');
    const updated = await (this.prisma as any).sponsorships.update({ where: { sponsorship_id: sponsorshipId }, data: { status, updated_at: new Date() } });
    return { message: 'An sabunta matsayin sponsorship.', sponsorship: updated };
  }
}

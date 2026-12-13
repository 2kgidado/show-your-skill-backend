import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getUserProfile(userId: string) {
    const user = await (this.prisma as any).users.findUnique({
      where: { user_id: userId },
      select: { user_id: true, username: true, email: true, account_type: true, profile_status: true, is_verified: true, created_at: true, profiles: true },
    });
    if (!user) throw new NotFoundException('Ba a samu mai amfani ba.');
    return user;
  }

  async updateMyProfile(userId: string, dto: any) {
    const existingUser = await (this.prisma as any).users.findUnique({ where: { user_id: userId }, include: { profiles: true } });
    if (!existingUser) throw new NotFoundException('Ba a samu mai amfani ba.');
    const data: any = {};
    for (const f of ['full_name','profile_photo_url','bio','country_id','city','main_skill_id','education','experience','portfolio_url','social_links','achievements','profile_visibility']) {
      if (dto[f] !== undefined) data[f] = dto[f];
    }
    const profile = existingUser.profiles
      ? await (this.prisma as any).profiles.update({ where: { user_id: userId }, data: { ...data, updated_at: new Date() } })
      : await (this.prisma as any).profiles.create({ data: { user_id: userId, full_name: dto.full_name || existingUser.username, ...data } });
    return { message: 'An sabunta profile cikin nasara.', profile };
  }
}

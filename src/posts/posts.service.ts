import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  async createPost(userId: string, dto: any, file?: any) {
    const mediaUrl = file ? `/uploads/${file.filename}` : dto.media_url;
    return await this.prisma.posts.create({
      data: {
        user_id: userId,
        skill_id: dto.skill_id,
        post_type: dto.post_type || 'Video',
        media_url: mediaUrl || 'https://example.com/default-video.mp4',
        caption: dto.caption,
        location: dto.location,
      },
      include: {
        users: {
          select: { user_id: true, username: true, email: true },
        },
        skills: true,
      },
    });
  }

  async getAllPosts() {
    return await this.prisma.posts.findMany({
      where: { status: 'Active', visibility: 'Public' },
      orderBy: { created_at: 'desc' },
      include: {
        users: {
          select: { user_id: true, username: true },
        },
        skills: true,
      },
    });
  }
}


import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InteractionsService {
  constructor(private readonly prisma: PrismaService) {}

  async toggleStar(userId: string, postId: string) {
    if (!userId) {
      throw new BadRequestException('Ba a sami ID na mai amfani ba.');
    }

    const postExists = await this.prisma.posts.findUnique({
      where: { post_id: postId },
      select: { post_id: true },
    });

    if (!postExists) {
      throw new NotFoundException('Ba a sami wannan post ɗin ba.');
    }

    const existing = await this.prisma.likes.findFirst({
      where: { user_id: userId, post_id: postId },
    });

    if (existing) {
      await this.prisma.likes.delete({
        where: { like_id: existing.like_id },
      });

      const totalStars = await this.prisma.likes.count({
        where: { post_id: postId },
      });

      return {
        message: 'An cire star daga post.',
        starred: false,
        totalStars,
      };
    }

    await this.prisma.likes.create({
      data: {
        user_id: userId,
        post_id: postId,
      },
    });

    const totalStars = await this.prisma.likes.count({
      where: { post_id: postId },
    });

    return {
      message: 'An bayar da star a kan post.',
      starred: true,
      totalStars,
    };
  }

  async addComment(userId: string, postId: string, commentText: string) {
    if (!userId) {
      throw new BadRequestException('Ba a sami ID na mai amfani ba.');
    }

    if (!commentText || !commentText.trim()) {
      throw new BadRequestException('Rubutun tsokaci ba zai zama fanko ba.');
    }

    const postExists = await this.prisma.posts.findUnique({
      where: { post_id: postId },
      select: { post_id: true },
    });

    if (!postExists) {
      throw new NotFoundException('Ba a sami wannan post ɗin ba.');
    }

    const comment = await this.prisma.comments.create({
      data: {
        user_id: userId,
        post_id: postId,
        comment_text: commentText.trim(),
      },
      include: {
        users: {
          select: {
            user_id: true,
            username: true,
          },
        },
      },
    });

    return {
      message: 'An adana tsokaci cikin nasara.',
      comment,
    };
  }

  async getComments(postId: string) {
    const comments = await this.prisma.comments.findMany({
      where: { post_id: postId },
      orderBy: { created_at: 'desc' },
      include: {
        users: {
          select: {
            user_id: true,
            username: true,
          },
        },
      },
    });

    return {
      count: comments.length,
      comments,
    };
  }
}
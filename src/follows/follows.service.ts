
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FollowsService {
  constructor(private readonly prisma: PrismaService) {}

  async followUser(followerId: string, followingId: string) {
    if (followerId === followingId) {
      throw new BadRequestException('Ba za ka iya bin kanka ba.');
    }

    const targetUser = await this.prisma.users.findUnique({
      where: { user_id: followingId },
      select: { user_id: true, username: true },
    });

    if (!targetUser) {
      throw new NotFoundException('Ba a sami wannan mai amfani ba.');
    }

    const existingFollow = await this.prisma.followers.findFirst({
      where: {
        follower_id: followerId,
        following_id: followingId,
      },
    });

    if (existingFollow) {
      throw new BadRequestException('Ka riga ka bi wannan mai amfani.');
    }

    await this.prisma.followers.create({
      data: {
        follower_id: followerId,
        following_id: followingId,
      },
    });

    return {
      message: 'An bi wannan mai amfani cikin nasara.',
      following: targetUser,
    };
  }

  async unfollowUser(followerId: string, followingId: string) {
    const existingFollow = await this.prisma.followers.findFirst({
      where: {
        follower_id: followerId,
        following_id: followingId,
      },
    });

    if (!existingFollow) {
      throw new BadRequestException('Ba ka bin wannan mai amfani a yanzu.');
    }

    await this.prisma.followers.deleteMany({
      where: {
        follower_id: followerId,
        following_id: followingId,
      },
    });

    return {
      message: 'An daina bin wannan mai amfani cikin nasara.',
    };
  }

  async getFollowers(userId: string) {
    const rows = await this.prisma.followers.findMany({
      where: { following_id: userId },
      include: {
        users_followers_follower_idTousers: {
          select: {
            user_id: true,
            username: true,
          },
        },
      },
    });

    const followers = rows.map((row) => row.users_followers_follower_idTousers);

    return {
      count: followers.length,
      followers,
    };
  }

  async getFollowing(userId: string) {
    const rows = await this.prisma.followers.findMany({
      where: { follower_id: userId },
      include: {
        users_followers_following_idTousers: {
          select: {
            user_id: true,
            username: true,
          },
        },
      },
    });

    const following = rows.map((row) => row.users_followers_following_idTousers);

    return {
      count: following.length,
      following,
    };
  }
}
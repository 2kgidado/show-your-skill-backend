
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ScoreService {
  constructor(private readonly prisma: PrismaService) {}

  async ratePost(postId: string, userId: string, scoreValue: number) {
    if (!userId) {
      throw new BadRequestException('Ba a sami ID na mai amfani ba.');
    }

    if (
      typeof scoreValue !== 'number' ||
      Number.isNaN(scoreValue) ||
      scoreValue < 1 ||
      scoreValue > 5
    ) {
      throw new BadRequestException('Maki (score) dole ya kasance tsakanin 1 zuwa 5.');
    }

    const post = await this.prisma.posts.findUnique({
      where: { post_id: postId },
      select: { post_id: true },
    });

    if (!post) {
      throw new NotFoundException('Ba a sami wannan post ɗin ba.');
    }

    const rating = await this.prisma.post_scores.upsert({
      where: {
        user_id_post_id: {
          user_id: userId,
          post_id: postId,
        },
      },
      update: {
        score_value: scoreValue,
      },
      create: {
        user_id: userId,
        post_id: postId,
        score_value: scoreValue,
      },
    });

    const summary = await this.getPostScore(postId);

    return {
      message: 'An adana maki cikin nasara.',
      rating,
      averageScore: summary.averageScore,
      totalRatings: summary.totalRatings,
    };
  }

  async getPostScore(postId: string) {
    const aggregate = await this.prisma.post_scores.aggregate({
      where: { post_id: postId },
      _avg: { score_value: true },
      _count: { score_value: true },
    });

    const rawAvg = Number(aggregate._avg.score_value ?? 0);
    const averageScore = Number(rawAvg.toFixed(2));
    const totalRatings = aggregate._count.score_value ?? 0;

    return {
      postId,
      averageScore,
      totalRatings,
    };
  }
}
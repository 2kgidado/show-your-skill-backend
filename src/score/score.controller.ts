import { Controller, Post, Get, Param, Body, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ScoreService } from './score.service';

@Controller('scores')
export class ScoreController {
  constructor(private readonly scoreService: ScoreService) {}

  @UseGuards(JwtAuthGuard)
  @Post(':postId')
  async ratePost(
    @Param('postId') postId: string,
    @Body() body: { score_value?: number; scoreValue?: number },
    @Request() req,
  ) {
    const authHeader = req.headers?.authorization || req.headers?.Authorization || '';
    const tokenPart = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    let tokenUserId: string | undefined;
    if (tokenPart.split('.').length === 3) {
      try {
        const payload = JSON.parse(Buffer.from(tokenPart.split('.')[1], 'base64url').toString('utf8'));
        tokenUserId = payload?.user_id || payload?.sub || payload?.id;
      } catch {}
    }
    const userId = req.user?.user_id || req.user?.sub || req.user?.id || req.user?.userId || tokenUserId;
    const scoreValue = body?.score_value ?? body?.scoreValue;
    return this.scoreService.ratePost(postId, userId, scoreValue as number);
  }

  @Get(':postId')
  async getPostScore(@Param('postId') postId: string) {
    return this.scoreService.getPostScore(postId);
  }
}

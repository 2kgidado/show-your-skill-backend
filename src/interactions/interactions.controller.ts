import { Controller, Post, Get, Body, Param, UseGuards, Request, BadRequestException } from '@nestjs/common';
import { InteractionsService } from './interactions.service';
import { AuthGuard } from '@nestjs/passport';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function assertValidUuid(id: string, label: string) {
  if (!id || !UUID_REGEX.test(id)) {
    throw new BadRequestException(`Invalid ${label} ID format.`);
  }
}

@Controller('interactions')
export class InteractionsController {
  constructor(private readonly interactionsService: InteractionsService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post('star/:postId')
  toggleStar(@Request() req, @Param('postId') postId: string) {
    assertValidUuid(postId, 'post');
    const userId = req.user?.user_id || req.user?.userId || req.user?.sub;
    if (!userId) {
      throw new BadRequestException('Authenticated user ID is missing.');
    }
    return this.interactionsService.toggleStar(userId, postId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('comment/:postId')
  addComment(@Request() req, @Param('postId') postId: string, @Body('comment_text') commentText: string) {
    assertValidUuid(postId, 'post');
    const userId = req.user?.user_id || req.user?.userId || req.user?.sub;
    if (!userId) {
      throw new BadRequestException('Authenticated user ID is missing.');
    }
    if (typeof commentText !== 'string' || !commentText.trim()) {
      throw new BadRequestException('comment_text is required.');
    }
    return this.interactionsService.addComment(userId, postId, commentText.trim());
  }

  @Get('comments/:postId')
  getComments(@Param('postId') postId: string) {
    assertValidUuid(postId, 'post');
    return this.interactionsService.getComments(postId);
  }
}

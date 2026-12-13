import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { InteractionsService } from './interactions.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('interactions')
export class InteractionsController {
  constructor(private readonly interactionsService: InteractionsService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post('star/:postId')
  toggleStar(@Request() req, @Param('postId') postId: string) {
    const userId = req.user?.user_id || req.user?.userId || req.user?.sub;
    return this.interactionsService.toggleStar(userId, postId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('comment/:postId')
  addComment(@Request() req, @Param('postId') postId: string, @Body('comment_text') commentText: string) {
    const userId = req.user?.user_id || req.user?.userId || req.user?.sub;
    return this.interactionsService.addComment(userId, postId, commentText);
  }

  @Get('comments/:postId')
  getComments(@Param('postId') postId: string) {
    return this.interactionsService.getComments(postId);
  }
}

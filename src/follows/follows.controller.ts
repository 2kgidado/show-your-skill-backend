import { Controller, Post, Delete, Get, Param, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FollowsService } from './follows.service';

@Controller('follows')
@UseGuards(AuthGuard('jwt'))
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  @Post(':id')
  async followUser(@Req() req: any, @Param('id') followingId: string) {
    return this.followsService.followUser(req.user.user_id, followingId);
  }

  @Delete(':id')
  async unfollowUser(@Req() req: any, @Param('id') followingId: string) {
    return this.followsService.unfollowUser(req.user.user_id, followingId);
  }

  @Get('followers/:id')
  async getFollowers(@Param('id') userId: string) {
    return this.followsService.getFollowers(userId);
  }

  @Get('following/:id')
  async getFollowing(@Param('id') userId: string) {
    return this.followsService.getFollowing(userId);
  }
}
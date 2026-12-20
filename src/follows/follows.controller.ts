import { Controller, Post, Delete, Get, Param, UseGuards, Req, BadRequestException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FollowsService } from './follows.service';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function assertValidUuid(id: string, label: string) {
  if (!id || !UUID_REGEX.test(id)) {
    throw new BadRequestException(`Invalid ${label} ID format.`);
  }
}

@Controller('follows')
@UseGuards(AuthGuard('jwt'))
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  @Post(':id')
  async followUser(@Req() req: any, @Param('id') followingId: string) {
    assertValidUuid(followingId, 'user');
    if (req.user?.user_id === followingId) {
      throw new BadRequestException('You cannot follow yourself.');
    }
    return this.followsService.followUser(req.user.user_id, followingId);
  }

  @Delete(':id')
  async unfollowUser(@Req() req: any, @Param('id') followingId: string) {
    assertValidUuid(followingId, 'user');
    return this.followsService.unfollowUser(req.user.user_id, followingId);
  }

  @Get('followers/:id')
  async getFollowers(@Param('id') userId: string) {
    assertValidUuid(userId, 'user');
    return this.followsService.getFollowers(userId);
  }

  @Get('following/:id')
  async getFollowing(@Param('id') userId: string) {
    assertValidUuid(userId, 'user');
    return this.followsService.getFollowing(userId);
  }
}

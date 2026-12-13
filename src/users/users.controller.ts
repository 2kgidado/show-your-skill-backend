import { Body, Controller, Get, Param, Patch, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(AuthGuard('jwt'))
  @Get('profile')
  getMyProfile(@Req() req: any) { return this.usersService.getUserProfile(req.user.userId || req.user.sub || req.user.user_id); }

  @UseGuards(AuthGuard('jwt'))
  @Patch('profile')
  updateMyProfile(@Req() req: any, @Body() body: any) { return this.usersService.updateMyProfile(req.user.userId || req.user.sub || req.user.user_id, body); }

  @Get(':id')
  getPublicProfile(@Param('id') id: string) { return this.usersService.getUserProfile(id); }
}

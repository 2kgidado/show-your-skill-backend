import { Controller, Get, Post, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OpportunityService } from './opportunity.service';

@Controller('opportunities')
export class OpportunityController {
  constructor(private readonly opportunityService: OpportunityService) {}

  @Get()
  findAll(@Query('type') type?: string, @Query('status') status?: string, @Query('is_remote') isRemote?: string) {
    return this.opportunityService.findAll({ type, status, isRemote });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.opportunityService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: any, @Request() req) {
    const authHeader = req.headers.authorization || req.headers.Authorization || '';
    const tokenPart = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    let tokenUserId: string | undefined;
    if (tokenPart.split('.').length === 3) {
      try {
        const payload = JSON.parse(Buffer.from(tokenPart.split('.')[1], 'base64url').toString('utf8'));
        tokenUserId = payload.user_id || payload.sub || payload.id;
      } catch {}
    }
    const userId = (req.user && (req.user.user_id || req.user.sub || req.user.id || req.user.userId)) || tokenUserId;
    return this.opportunityService.create(userId, body);
  }
}
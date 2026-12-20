
import { Controller, Get, Post, Param, Body, Query, UseGuards, Request, BadRequestException } from '@nestjs/common';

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

    const validTypes = ['Job', 'Sponsorship', 'Trial', 'Scholarship', 'Internship', 'Investment', 'Remote'];
    const validStatuses = ['Open', 'Closed', 'Suspended'];
    if (!body || !validTypes.includes(body.opportunity_type)) {
      throw new BadRequestException('Invalid opportunity_type.');
    }
    if (body.status && !validStatuses.includes(body.status)) {
      throw new BadRequestException('Invalid status.');
    }

    return this.opportunityService.create(userId, body);
  }

  @UseGuards(JwtAuthGuard)
  @Post(":id/apply")
  apply(@Param("id") id: string, @Body() body: any, @Request() req) {
    if (!id || !String(id).trim()) {
      throw new BadRequestException('Invalid opportunity id.');
    }
    if (!body || typeof body !== 'object') {
      throw new BadRequestException('Application payload is required.');
    }

    const h = (req.headers && (req.headers.authorization || req.headers.Authorization)) || "";
    const tp = h.startsWith("Bearer ") ? h.slice(7) : "";
    let tUid;
    if (tp.split(".").length === 3) { try { const p = JSON.parse(Buffer.from(tp.split(".")[1], "base64url").toString("utf8")); tUid = (p && (p.user_id || p.sub || p.id)); } catch {} }
    const uid = (req.user && (req.user.user_id || req.user.sub || req.user.id || req.user.userId)) || tUid;
    if (!uid) {
      throw new BadRequestException('Unable to resolve authenticated user.');
    }

    return this.opportunityService.apply(id, uid, body);
  }
}

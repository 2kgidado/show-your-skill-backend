import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UniversitiesService } from './universities.service';

@Controller('universities')
export class UniversitiesController {
  constructor(private readonly universitiesService: UniversitiesService) {}

  private extractUserId(req: any): string | undefined {
    const authHeader = req.headers?.authorization || req.headers?.Authorization || '';
    const tokenPart = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    let tokenUserId: string | undefined;
    if (tokenPart.split('.').length === 3) {
      try {
        const payload = JSON.parse(Buffer.from(tokenPart.split('.')[1], 'base64url').toString('utf8'));
        tokenUserId = payload.user_id || payload.sub || payload.id;
      } catch {}
    }
    return (req.user && (req.user.user_id || req.user.sub || req.user.id || req.user.userId)) || tokenUserId;
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: any, @Request() req) { return this.universitiesService.create(this.extractUserId(req)!, body); }

  @Get()
  findAll(@Query('q') q?: string, @Query('verified') verified?: string) { return this.universitiesService.findAll({ q, verified }); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.universitiesService.findOne(id); }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/verify')
  verify(@Param('id') id: string) { return this.universitiesService.verify(id); }
}
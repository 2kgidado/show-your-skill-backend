import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { SponsorshipsService } from './sponsorships.service';
import { CreateSponsorshipDto, UpdateSponsorshipStatusDto } from './dto/sponsorship.dto';

@UseGuards(AuthGuard('jwt'))
@Controller('sponsorships')
export class SponsorshipsController {
  constructor(private readonly sponsorshipsService: SponsorshipsService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateSponsorshipDto) {
    return this.sponsorshipsService.createInquiry(req.user.userId || req.user.sub || req.user.user_id, dto);
  }

  @Get('sent')
  getSent(@Req() req: any) {
    return this.sponsorshipsService.getSent(req.user.userId || req.user.sub || req.user.user_id);
  }

  @Get('received')
  getReceived(@Req() req: any) {
    return this.sponsorshipsService.getReceived(req.user.userId || req.user.sub || req.user.user_id);
  }

  @Patch(':id/status')
  updateStatus(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateSponsorshipStatusDto) {
    return this.sponsorshipsService.updateStatus(req.user.userId || req.user.sub || req.user.user_id, id, dto.status);
  }
}

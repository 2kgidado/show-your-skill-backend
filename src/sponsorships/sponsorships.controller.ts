import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards , BadRequestException} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { SponsorshipsService } from './sponsorships.service';
import { CreateSponsorshipDto, UpdateSponsorshipStatusDto } from './dto/sponsorship.dto';

@UseGuards(AuthGuard('jwt'))

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function assertValidUuid(id: string, label: string) {
  if (!id || !UUID_REGEX.test(id)) {
    throw new BadRequestException("Invalid " + label + " ID format.");
  }
}

@Controller('sponsorships')
export class SponsorshipsController {
  constructor(private readonly sponsorshipsService: SponsorshipsService) {}

  private getUserId(req: any): string {
    const u = req && req.user ? req.user : {};
    const id = u.userId || u.sub || u.user_id || u.id;
    if (!id) {
      throw new BadRequestException("Authenticated user ID is missing.");
    }
    return id;
  }

  @Post()
  create(@Req() req: any, @Body() dto: CreateSponsorshipDto) {
    const userId = this.getUserId(req);
    if (!dto || typeof dto !== "object" || Array.isArray(dto)) {
      throw new BadRequestException("Invalid sponsorship payload.");
    }
    return this.sponsorshipsService.createInquiry(userId, dto);
  }

  @Get('sent')
  getSent(@Req() req: any) {
    return this.sponsorshipsService.getSent(this.getUserId(req));
  }

  @Get('received')
  getReceived(@Req() req: any) {
    return this.sponsorshipsService.getReceived(this.getUserId(req));
  }

  @Patch(':id/status')
  updateStatus(@Req() req: any, @Param("id") id: string, @Body() dto: UpdateSponsorshipStatusDto) {
    const userId = this.getUserId(req);
    assertValidUuid(id, "sponsorship");
    if (!dto || typeof dto.status !== "string" || !dto.status.trim()) {
      throw new BadRequestException("status must be a non-empty string.");
    }
    return this.sponsorshipsService.updateStatus(userId, id, dto.status.trim());
  }
}

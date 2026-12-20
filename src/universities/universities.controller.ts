import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards, Request , BadRequestException} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UniversitiesService } from './universities.service';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function assertValidUuid(id: string, label: string) {
  if (!id || !UUID_REGEX.test(id)) {
    throw new BadRequestException("Invalid " + label + " ID format.");
  }
}

@Controller('universities')
export class UniversitiesController {
  constructor(private readonly universitiesService: UniversitiesService) {}

  private extractUserId(req: any): string {
    const headers = (req && req.headers) || {};
    const authHeader = headers.authorization || headers.Authorization || "";
    const tokenPart = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    let tokenUserId: string | undefined;
    if (tokenPart.split(".").length === 3) {
      try {
        const payload = JSON.parse(Buffer.from(tokenPart.split(".")[1], "base64url").toString("utf8"));
        tokenUserId = payload && (payload.user_id || payload.sub || payload.id);
      } catch (e) {}
    }
    const u = (req && req.user) || {};
    const userId = u.user_id || u.sub || u.id || u.userId || tokenUserId;
    if (!userId) {
      throw new BadRequestException("Authenticated user ID is missing.");
    }
    return userId;
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: any, @Request() req) {
    const userId = this.extractUserId(req);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new BadRequestException("Invalid university payload.");
    }
    return this.universitiesService.create(userId, body);
  }

  @Get()
  findAll(@Query("q") q?: string, @Query("verified") verified?: string) { return this.universitiesService.findAll({ q, verified }); }

  @Get(':id')
  findOne(@Param("id") id: string) {
    assertValidUuid(id, "university");
    return this.universitiesService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/verify')
  verify(@Param("id") id: string, @Request() req) {
    const userId = this.extractUserId(req);
    assertValidUuid(id, "university");
    return this.universitiesService.verify(id, userId);
  }
}

import { Controller, Post, Get, Body, Param, Request, UseGuards, BadRequestException } from "@nestjs/common";
import { ScoreService } from "./score.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function assertValidUuid(id: string, label: string) {
  if (!id || !UUID_REGEX.test(id)) {
    throw new BadRequestException("Invalid " + label + " ID format.");
  }
}

@Controller('scores')
export class ScoreController {
  constructor(private readonly scoreService: ScoreService) {}

  @UseGuards(JwtAuthGuard)
  @Post(':postId')
  async ratePost(
    @Param("postId") postId: string,
    @Body() body: { score_value?: number; scoreValue?: number },
    @Request() req,
  ) {
    assertValidUuid(postId, "post");
    const authHeader = (req.headers && (req.headers.authorization || req.headers.Authorization)) || "";
    const tokenPart = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    let tokenUserId: string | undefined;
    if (tokenPart.split(".").length === 3) {
      try {
        const payload = JSON.parse(Buffer.from(tokenPart.split(".")[1], "base64url").toString("utf8"));
        tokenUserId = (payload && (payload.user_id || payload.sub || payload.id)) || undefined;
      } catch (e) {}
    }
    const u = req.user || {};
    const userId = u.user_id || u.sub || u.id || u.userId || tokenUserId;
    if (!userId) {
      throw new BadRequestException("Authenticated user ID is missing.");
    }
    const rawScore = body ? (body.score_value !== undefined ? body.score_value : body.scoreValue) : undefined;
    const scoreValue = typeof rawScore === "number" ? rawScore : Number(rawScore);
    if (rawScore === undefined || rawScore === null || String(rawScore).trim() === "" || !Number.isFinite(scoreValue)) {
      throw new BadRequestException("score_value must be a valid number.");
    }
    return this.scoreService.ratePost(postId, userId, scoreValue);
  }

  @Get(':postId')
  async getPostScore(@Param("postId") postId: string) {
    assertValidUuid(postId, "post");
    return this.scoreService.getPostScore(postId);
  }
}

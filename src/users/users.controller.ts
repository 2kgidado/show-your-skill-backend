import { Body, Controller, Get, Param, Patch, Req, UseGuards, BadRequestException } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { UsersService } from "./users.service";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function assertValidUuid(id: string, label: string) {
  if (!id || !UUID_REGEX.test(id)) {
    throw new BadRequestException("Invalid " + label + " ID format.");
  }
}

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  private getUserId(req: any): string {
    const u = req && req.user ? req.user : {};
    const id = u.userId || u.sub || u.user_id || u.id;
    if (!id) {
      throw new BadRequestException("Authenticated user ID is missing.");
    }
    return id;
  }

  @UseGuards(AuthGuard('jwt'))
  @Get("profile")
  getMyProfile(@Req() req: any) { return this.usersService.getUserProfile(this.getUserId(req)); }

  @UseGuards(AuthGuard('jwt'))
  @Patch("profile")
  updateMyProfile(@Req() req: any, @Body() body: any) {
    const userId = this.getUserId(req);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new BadRequestException("Invalid profile payload.");
    }
    return this.usersService.updateMyProfile(userId, body);
  }

  @Get(':id')
  getPublicProfile(@Param("id") id: string) {
    assertValidUuid(id, "user");
    return this.usersService.getUserProfile(id);
  }
}

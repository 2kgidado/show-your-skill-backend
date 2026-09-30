import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'secretKey',
    });
  }

  async validate(payload: any) {
    const id = payload.user_id || payload.sub || payload.id;
    if (!id) {
      throw new UnauthorizedException('Invalid token payload');
    }
    const user = await this.prisma.users.findUnique({
      where: { user_id: id },
    });
    if (!user) {
      return { user_id: id, email: payload.email };
    }
    return user;
  }
}

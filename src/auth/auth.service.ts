import { Injectable, UnauthorizedException, BadRequestException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async signUp(dto: any) {
    try {
      const hashedPassword = await bcrypt.hash(dto.password, 10);
      const email = dto.email.toLowerCase().trim();
      const uniqueSuffix = Date.now();
      const username = dto.username ? `${dto.username}_${uniqueSuffix}` : `user_${uniqueSuffix}`;

      const userData: any = {
        email,
        username,
      };

      try {
        const __u1 = await this.prisma.users.create({ data: { ...userData, password_hash: hashedPassword } }); const { password_hash: _h1, password: _p1, ...__s1 } = (__u1 as any); return __s1;
      } catch (err1) {
        try {
          const __u2 = await this.prisma.users.create({ data: { ...userData, password: hashedPassword } }); const { password_hash: _h2, password: _p2, ...__s2 } = (__u2 as any); return __s2;
        } catch (err2) {
          throw err1;
        }
      }
    } catch (error: any) { const code = error?.code ?? error?.cause?.code; if (code === 'P2002') throw new ConflictException('Wannan email ko username ya riga ya yi amfani da shi.'); console.error('SIGNUP PRISMA ERROR:', error); throw error; }
  }

  async login(dto: any) {
    const cleanEmail = dto.email.toLowerCase().trim();
    const user = await this.prisma.users.findFirst({
      where: { email: cleanEmail },
    });
    if (!user) {
      throw new UnauthorizedException('User not found with this email');
    }
    const pass = (user as any).password_hash || (user as any).password;
    const isMatch = await bcrypt.compare(dto.password, pass);
    if (!isMatch) {
      throw new UnauthorizedException('Password does not match');
    }
    const payload = { sub: user.user_id, user_id: user.user_id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}

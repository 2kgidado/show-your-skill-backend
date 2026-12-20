import { Controller, Post, Body, Get, UseGuards, Request, BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  signup(@Body() dto: any) {
    if (!dto || typeof dto !== 'object') {
      throw new BadRequestException('Invalid request body.');
    }
    if (!dto.email || typeof dto.email !== 'string' || !dto.email.trim()) {
      throw new BadRequestException('Email is required.');
    }
    if (!dto.password || typeof dto.password !== 'string' || dto.password.length < 6) {
      throw new BadRequestException('Password must be at least 6 characters.');
    }
    return this.authService.signUp(dto);
  }

  @Post('login')
  login(@Body() dto: any) {
    if (!dto || typeof dto !== 'object') {
      throw new BadRequestException('Invalid request body.');
    }
    if (!dto.email || typeof dto.email !== 'string' || !dto.email.trim()) {
      throw new BadRequestException('Email is required.');
    }
    if (!dto.password || typeof dto.password !== 'string') {
      throw new BadRequestException('Password is required.');
    }
    return this.authService.login(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;
  }
}

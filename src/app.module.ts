import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { SkillsModule } from './skills/skills.module';

@Module({ imports: [PrismaModule, AuthModule, SkillsModule] })
export class AppModule {}

import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { SkillsModule } from './skills/skills.module';
import { PostsModule } from './posts/posts.module';

@Module({
  imports: [PostsModule, AuthModule, PrismaModule, SkillsModule],
})
export class AppModule {}

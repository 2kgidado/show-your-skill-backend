import { UsersModule } from './users/users.module';
import { SponsorshipsModule } from './sponsorships/sponsorships.module';
import { Module } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UniversitiesModule } from './universities/universities.module';
import { OpportunityModule } from './opportunity/opportunity.module';
import { PostsModule } from './posts/posts.module';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { SkillsModule } from './skills/skills.module';
import { InteractionsModule } from './interactions/interactions.module';
import { ScoreModule } from './score/score.module';
import { FollowsModule } from './follows/follows.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
    UniversitiesModule,
    OpportunityModule,
    PostsModule,
    AuthModule,
    PrismaModule,
    SkillsModule,
    InteractionsModule,
    ScoreModule,
    FollowsModule,
    UsersModule,
    SponsorshipsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

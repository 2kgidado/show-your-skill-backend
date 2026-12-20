import { ValidationPipe } from '@nestjs/common'; 
import { PrismaExceptionFilter } from './common/filters/prisma-exception.filter';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const origins=(process.env.CORS_ORIGINS??'').split(',').map(o=>o.trim()).filter(Boolean); app.enableCors({origin:origins.length?origins:false,credentials:true});

  app.useGlobalFilters(new PrismaExceptionFilter());
  app.useGlobalPipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true}));
  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
bootstrap();

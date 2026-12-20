import { Controller, Post, Get, Body, Query, Req, UseGuards, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';

function parsePositiveInt(val: string | undefined, name: string): number | undefined {
  if (val === undefined || val === '') return undefined;
  const num = Number(val);
  if (!Number.isInteger(num) || num <= 0) {
    throw new BadRequestException(`${name} must be a positive integer.`);
  }
  return num;
}

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async createPost(@Req() req: any, @Body() dto: CreatePostDto, @UploadedFile() file?: any) {
    const uid = req.user?.user_id || req.user?.userId || req.user?.sub;
    if (!uid) {
      throw new BadRequestException('Authenticated user ID is missing.');
    }
    if (!dto || typeof dto !== 'object') {
      throw new BadRequestException('Invalid post payload.');
    }
    return this.postsService.createPost(uid, dto, file);
  }

  @Get()
  async getAllPosts(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('skill_id') skillId?: string,
    @Query('category_id') categoryId?: string,
    @Query('post_type') postType?: string,
    @Query('location') location?: string,
  ) {
    const parsedPage = parsePositiveInt(page, 'page');
    const parsedLimit = parsePositiveInt(limit, 'limit');
    return this.postsService.getAllPosts({
      page: parsedPage !== undefined ? String(parsedPage) : undefined,
      limit: parsedLimit !== undefined ? String(parsedLimit) : undefined,
      search,
      skill_id: skillId,
      category_id: categoryId,
      post_type: postType,
      location,
    });
  }
}

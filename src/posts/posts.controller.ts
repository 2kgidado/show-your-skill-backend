import { Controller, Post, Get, Body, Query, UseGuards, Req, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async createPost(@Req() req: any, @Body() dto: CreatePostDto, @UploadedFile() file?: any) {
    const uid = req.user.user_id ? req.user.user_id : (req.user.userId ? req.user.userId : req.user.sub);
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
    return this.postsService.getAllPosts({ page, limit, search, skill_id: skillId, category_id: categoryId, post_type: postType, location });
  }
}

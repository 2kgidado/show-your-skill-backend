import { Controller, Post, Get, Body, UseGuards, Req, UseInterceptors, UploadedFile } from '@nestjs/common';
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
    return this.postsService.createPost(req.user.user_id || req.user.userId || req.user.sub, dto, file);
  }

  @Get()
  async getAllPosts() {
    return this.postsService.getAllPosts();
  }
}

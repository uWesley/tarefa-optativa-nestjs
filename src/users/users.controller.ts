import { Controller, Get, Post, Body, Put, Patch, Param, Delete } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post() create(@Body() body: any) { return this.usersService.create(body); }
  @Get() findAll() { return this.usersService.findAll(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.usersService.findOne(id); }
  @Put(':id') update(@Param('id') id: string, @Body() body: any) { return this.usersService.update(id, body); }
  @Patch(':id') patch(@Param('id') id: string, @Body() body: any) { return this.usersService.patch(id, body); }
  @Delete(':id') remove(@Param('id') id: string) { return this.usersService.remove(id); }
}
import {
  Controller,
  Get,
  Patch,
  Req,
  Body,
  UseGuards,
} from '@nestjs/common';

import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Get User Profile
  @Get('profile')
  async getProfile(@Req() request: any) {
    return this.usersService.getProfile(request.user.sub);
  }

  // Update User Profile
  @Patch('profile')
  async updateProfile(
    @Req() request: any,
    @Body() body: { name?: string; email?: string },
  ) {
    return this.usersService.updateProfile(
      request.user.sub,
      body,
    );
  }

  // Change Password
  @Patch('change-password')
  async changePassword(
    @Req() request: any,
    @Body()
    body: {
      oldPassword: string;
      newPassword: string;
    },
  ) {
    return this.usersService.changePassword(
      request.user.sub,
      body.oldPassword,
      body.newPassword,
    );
  }

  // Admin Only Route
  @Get('admin-test')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  adminTest() {
    return {
      message: 'Welcome Admin! You have access.',
    };
  }
}
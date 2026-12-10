import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseInterceptors,
} from '@nestjs/common';
import { AuthService, LoginResult } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { TransformInterceptor } from '../common/interceptors/transform.interceptor.js';
import { LoggingInterceptor } from '../common/interceptors/logging.interceptor.js';

@Controller('auth')
@UseInterceptors(LoggingInterceptor, TransformInterceptor)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto): Promise<LoginResult> {
    return this.authService.login(loginDto);
  }
}

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService, verifyPassword } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';

export interface LoginResult {
  accessToken: string;
  tokenType: 'Bearer';
  user: { id: number; name: string; email: string; role: string };
}

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Login simulasi: token hanya Base64 dari payload (BUKAN JWT sungguhan,
   * tanpa tanda tangan). Pada aplikasi nyata gunakan JWT yang ditandatangani.
   */
  async login(dto: LoginDto): Promise<LoginResult> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user || !verifyPassword(dto.password, user.password)) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const payload = { sub: user.id, role: user.role, iat: Date.now() };
    const accessToken = Buffer.from(JSON.stringify(payload)).toString('base64');

    return {
      accessToken,
      tokenType: 'Bearer',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}

import { Injectable, ConflictException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { CreateUserDto, UserRole } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { ResourceNotFoundException } from '../common/exceptions/resource-not-found.exception.js';

export interface User {
  id: number;
  name: string;
  email: string;
  password: string; // format: salt:hash (scrypt)
  role: string;
  createdAt: Date;
}

export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(plain, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(plain: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const candidate = scryptSync(plain, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return (
    candidate.length === expected.length && timingSafeEqual(candidate, expected)
  );
}

@Injectable()
export class UsersService {
  // "Database" in-memory milik User Service
  private users: User[] = [
    {
      id: 1,
      name: 'Administrator',
      email: 'admin@example.com',
      password: hashPassword('admin12345'),
      role: UserRole.ADMIN,
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  private toResponse(user: User): UserResponseDto {
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  async findAll(): Promise<UserResponseDto[]> {
    return this.users.map((user) => this.toResponse(user));
  }

  async findOne(id: number): Promise<UserResponseDto> {
    const user = this.users.find((u) => u.id === id);
    if (!user) {
      throw new ResourceNotFoundException('User', id);
    }
    return this.toResponse(user);
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find((u) => u.email === email);
  }

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const existing = await this.findByEmail(createUserDto.email);
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const user: User = {
      id: this.nextId++,
      name: createUserDto.name,
      email: createUserDto.email,
      password: hashPassword(createUserDto.password),
      role: createUserDto.role ?? UserRole.USER,
      createdAt: new Date(),
    };
    this.users.push(user);
    return this.toResponse(user);
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) {
      throw new ResourceNotFoundException('User', id);
    }

    if (updateUserDto.email) {
      const duplicate = this.users.find(
        (u) => u.email === updateUserDto.email && u.id !== id,
      );
      if (duplicate) {
        throw new ConflictException('Email sudah terdaftar');
      }
    }

    const { password, ...rest } = updateUserDto;
    this.users[index] = {
      ...this.users[index],
      ...rest,
      ...(password ? { password: hashPassword(password) } : {}),
    };
    return this.toResponse(this.users[index]);
  }

  async remove(id: number): Promise<void> {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) {
      throw new ResourceNotFoundException('User', id);
    }
    this.users.splice(index, 1);
  }
}

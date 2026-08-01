import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../modules/users/entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersRepository.findOne({
      where: { email },
      relations: ['roles', 'roles.permissions'],
    });

    if (user && (await bcrypt.compare(password, user.password_hash))) {
      return user;
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.is_active) {
      throw new UnauthorizedException('User account is inactive');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      roles: user.roles.map((role) => role.name),
      permissions: user.roles.flatMap((role) =>
        role.permissions.map((perm) => perm.code),
      ),
    };

    // Update last login
    await this.usersRepository.update(user.id, {
      last_login_at: new Date(),
    });

    return {
      access_token: this.jwtService.sign(payload),
      token_type: 'Bearer',
      expires_in: 86400, // 24 hours
      user: {
        id: user.id,
        email: user.email,
        first_name_ar: user.first_name_ar,
        first_name_en: user.first_name_en,
        last_name_ar: user.last_name_ar,
        last_name_en: user.last_name_en,
        roles: user.roles.map((role) => role.name),
        permissions: user.roles.flatMap((role) =>
          role.permissions.map((perm) => perm.code),
        ),
      },
    };
  }

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    const user = this.usersRepository.create({
      email: registerDto.email,
      password_hash: passwordHash,
      first_name_ar: registerDto.first_name_ar,
      first_name_en: registerDto.first_name_en,
      last_name_ar: registerDto.last_name_ar,
      last_name_en: registerDto.last_name_en,
      phone: registerDto.phone,
    });

    await this.usersRepository.save(user);

    return {
      message: 'User registered successfully',
      user_id: user.id,
    };
  }

  async getProfile(userId: string) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: ['roles', 'roles.permissions'],
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      first_name_ar: user.first_name_ar,
      first_name_en: user.first_name_en,
      last_name_ar: user.last_name_ar,
      last_name_en: user.last_name_en,
      phone: user.phone,
      is_active: user.is_active,
      last_login_at: user.last_login_at,
      roles: user.roles.map((role) => ({
        name: role.name,
        name_ar: role.name_ar,
        name_en: role.name_en,
        permissions: role.permissions.map((perm) => ({
          code: perm.code,
          name_ar: perm.name_ar,
          name_en: perm.name_en,
        })),
      })),
    };
  }

  async refreshToken(userId: string) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: ['roles', 'roles.permissions'],
    });

    if (!user || !user.is_active) {
      throw new UnauthorizedException('Invalid user');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      roles: user.roles.map((role) => role.name),
      permissions: user.roles.flatMap((role) =>
        role.permissions.map((perm) => perm.code),
      ),
    };

    return {
      access_token: this.jwtService.sign(payload),
      token_type: 'Bearer',
      expires_in: 86400,
    };
  }
}

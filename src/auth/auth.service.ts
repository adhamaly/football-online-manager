import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthDto } from './dtos/auth.dto';
import { JwtPayload } from './types/auth.types';
import { User } from '@prisma/client';
import { AuthResponseDto } from './dtos/response.dto';
import { UsersService } from 'src/users/user.service';
import { Publisher } from 'src/messaging/publisher.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwtService: JwtService,
    private usersService: UsersService,
    private readonly publisher: Publisher,
  ) {}

  async authenticate(authDto: AuthDto): Promise<AuthResponseDto> {
    const { email, password } = authDto;

    const user = await this.usersService.findByEmail(email);
    if (user) {
      return this.loginExistingUser(user, password);
    }

    return this.registerNewUser(authDto);
  }

  private async loginExistingUser(user: User, password: string) {
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    this.logger.log(`User logged in: ${user.email}`);

    const accessToken = await this.generateToken(user);
    delete user.password;
    return {
      user,
      accessToken,
    };
  }

  private async registerNewUser({ email, password }: AuthDto) {
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await this.usersService.create(email, hashedPassword);

    // Publish Message for new user registration event
    await this.publisher.publishTeamCreation(user.id);

    const accessToken = await this.generateToken(user);
    delete user.password;

    return {
      user,
      accessToken,
    };
  }

  private async generateToken(user: User) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
    };

    return await this.jwtService.signAsync(payload);
  }

  async validateUser(userId: string) {
    return this.usersService.findById(userId);
  }
}

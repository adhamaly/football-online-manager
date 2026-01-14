import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto } from './dtos/auth.dto';
import { AuthResponseDto } from './dtos/response.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async authenticate(@Body() authDto: AuthDto): Promise<AuthResponseDto> {
    return this.authService.authenticate(authDto);
  }
}

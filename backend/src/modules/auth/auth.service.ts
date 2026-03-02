import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersRepo.findOne({ where: { email } });
    if (user && (await bcrypt.compare(pass, user.passwordHash))) {
      const { passwordHash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { username: user.email, sub: user.id, org: user.organizationId };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async register(orgId: number, email: string, password: string) {
    const hash = await bcrypt.hash(password, 10);
    const user = this.usersRepo.create({
      organizationId: orgId,
      email,
      passwordHash: hash,
      role: 'admin',
    });
    return this.usersRepo.save(user);
  }
}

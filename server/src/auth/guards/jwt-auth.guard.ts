import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { toPublicUser } from '../../users/users.repository.js';
import { UsersService } from '../../users/users.service.js';
import type { AuthenticatedUser, JwtPayload } from '../auth.types.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { permissionsForRole } from '../permissions.js';

type RequestWithUser = {
  headers: Record<string, string | string[] | undefined>;
  user?: AuthenticatedUser;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const header = request.headers.authorization;
    const authHeader = Array.isArray(header) ? header[0] : header;
    const [scheme, token] = authHeader?.split(' ') ?? [];

    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('Authentication required.');
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Your session is invalid or has expired.');
    }

    const record = await this.usersService.findRecordById(payload.sub);
    if (!record) {
      throw new UnauthorizedException('Your session is no longer valid.');
    }
    if (record.status !== 'active') {
      throw new UnauthorizedException('This account has been suspended.');
    }

    request.user = {
      ...toPublicUser(record),
      permissions: permissionsForRole(record.role),
    };

    return true;
  }
}

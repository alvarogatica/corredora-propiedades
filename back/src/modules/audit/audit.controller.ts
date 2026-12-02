import {
  Controller,
  Get,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuditService } from './audit.service';
import { Role } from '../../common/enums';
import { Roles } from '../../common/decorators';
import { RolesGuard } from '../../common/guards';

@Controller('audit')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(Role.ADMIN)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  findAll(
    @Query('limit') limit?: string,
    @Query('userId', new ParseUUIDPipe({ optional: true })) userId?: string,
  ) {
    const parsedLimit = limit ? Math.min(Math.max(Number(limit) || 100, 1), 500) : 100;
    return this.auditService.findAll(parsedLimit, userId);
  }
}

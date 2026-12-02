import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto, UpdateAppointmentStatusDto } from './dto';
import { Role } from '../../common/enums';
import { Roles, CurrentUser } from '../../common/decorators';
import type { AuthenticatedUser } from '../../common/decorators';
import { RolesGuard } from '../../common/guards';

@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Get('slots/:propertyId')
  getAvailableSlots(
    @Param('propertyId', ParseUUIDPipe) propertyId: string,
    @Query('date') date: string,
  ) {
    return this.appointmentsService.getAvailableSlots(propertyId, date);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.CLIENT)
  @Post()
  createByClient(
    @Body() dto: CreateAppointmentDto,
    @CurrentUser() client: AuthenticatedUser,
  ) {
    return this.appointmentsService.createByClient(dto, client.id);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.CLIENT)
  @Get('my')
  getMyAppointments(@CurrentUser() client: AuthenticatedUser) {
    return this.appointmentsService.findForClient(client.id);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.CLIENT)
  @Patch(':id/cancel')
  cancelByClient(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() client: AuthenticatedUser,
  ) {
    return this.appointmentsService.cancelByClient(id, client.id);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.AGENT, Role.ADMIN)
  @Get('agent/agenda')
  getAgentAgenda(@CurrentUser() staff: AuthenticatedUser) {
    return this.appointmentsService.findAgendaForAgent(staff.id);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/all')
  getAllForAdmin(
    @Query('agentId', new ParseUUIDPipe({ optional: true })) agentId?: string,
    @Query('clientId', new ParseUUIDPipe({ optional: true })) clientId?: string,
  ) {
    return this.appointmentsService.findAllForAdmin({ agentId, clientId });
  }

  @UseGuards(AuthGuard('jwt'))
  @Get(':id')
  getOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.appointmentsService.findOneForUser(
      id,
      user.id,
      user.role as Role,
    );
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.AGENT, Role.ADMIN)
  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAppointmentStatusDto,
    @CurrentUser() staff: AuthenticatedUser,
  ) {
    return this.appointmentsService.updateStatusByStaff(
      id,
      dto,
      staff.id,
      staff.role as Role,
    );
  }
}

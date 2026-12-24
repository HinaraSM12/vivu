import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  type AuthenticatedRequest,
  JwtAuthGuard,
  RequireRoles,
  RolesGuard,
} from '../auth/rbac.guards';
import { GatewayCompanionService } from './gateway-companion.service';

@ApiTags('companion')
@ApiBearerAuth()
@Controller('me')
@UseGuards(JwtAuthGuard, RolesGuard)
@RequireRoles('STUDENT')
export class CompanionGatewayController {
  constructor(
    @Inject(GatewayCompanionService)
    private readonly companion: GatewayCompanionService,
  ) {}

  @Get('companion')
  getState(@Req() req: AuthenticatedRequest) {
    return { state: this.companion.getState(req.authClaims?.sub ?? '') };
  }

  @Put('companion')
  saveState(
    @Req() req: AuthenticatedRequest,
    @Body() body?: { state?: unknown },
  ) {
    return {
      state: this.companion.saveState(req.authClaims?.sub ?? '', body?.state),
    };
  }

  @Get('evidence')
  listEvidence(@Req() req: AuthenticatedRequest) {
    return this.companion.listEvidence(req.authClaims?.sub ?? '');
  }

  @Get('evidence/:evidenceId')
  getEvidence(
    @Req() req: AuthenticatedRequest,
    @Param('evidenceId') evidenceId: string,
  ) {
    return this.companion.getEvidence(req.authClaims?.sub ?? '', evidenceId);
  }

  @Post('evidence')
  addEvidence(
    @Req() req: AuthenticatedRequest,
    @Body() body?: { missionCode?: unknown; dataUrl?: unknown },
  ) {
    return this.companion.addEvidence(req.authClaims?.sub ?? '', body ?? {});
  }

  @Delete('evidence/:evidenceId')
  @HttpCode(HttpStatus.OK)
  removeEvidence(
    @Req() req: AuthenticatedRequest,
    @Param('evidenceId') evidenceId: string,
  ) {
    return this.companion.removeEvidence(
      req.authClaims?.sub ?? '',
      evidenceId,
    );
  }
}

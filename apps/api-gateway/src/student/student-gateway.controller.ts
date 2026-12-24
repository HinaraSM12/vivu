import { GatewayCompanionService } from '../companion/gateway-companion.service';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Optional,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { GatewayAnalyticsService } from '../analytics/gateway-analytics.service';
import {
  type AuthenticatedRequest,
  JwtAuthGuard,
  RequireRoles,
  RolesGuard,
} from '../auth/rbac.guards';
import { GatewayRecommendationService } from '../recommendation/gateway-recommendation.service';
import {
  type GatewayConsentRecord,
  type GatewayPersonalizationPreferences,
  type GatewayStudentProfile,
  GatewayStudentService,
  type PreferredTone,
} from './gateway-student.service';

@Controller('me')
@UseGuards(JwtAuthGuard, RolesGuard)
@RequireRoles('STUDENT')
export class StudentGatewayController {
  constructor(
    @Inject(GatewayStudentService)
    private readonly studentService: GatewayStudentService,
    @Optional()
    @Inject(GatewayRecommendationService)
    private readonly recommendationService?: GatewayRecommendationService,
    @Optional()
    @Inject(GatewayAnalyticsService)
    private readonly analyticsService?: GatewayAnalyticsService,
    @Optional()
    @Inject(GatewayCompanionService)
    private readonly companionService?: GatewayCompanionService,
  ) {}

  @Get('consent')
  getConsent(@Req() request: AuthenticatedRequest): GatewayConsentRecord {
    const studentId = request.authClaims?.sub ?? '';
    return this.studentService.getConsent(studentId);
  }

  @Post('consent')
  @HttpCode(HttpStatus.OK)
  acceptConsent(
    @Req() request: AuthenticatedRequest,
    @Body()
    body?: {
      consentVersion?: string;
      allowPersonalization?: boolean;
      allowOptionalWellbeingContext?: boolean;
      preferredTone?: PreferredTone;
    },
  ): {
    consent: GatewayConsentRecord;
    preferences: GatewayPersonalizationPreferences;
  } {
    const studentId = request.authClaims?.sub ?? '';
    return this.studentService.acceptConsent(studentId, body);
  }

  @Post('consent/withdraw')
  @HttpCode(HttpStatus.OK)
  withdrawConsent(@Req() request: AuthenticatedRequest): {
    consent: GatewayConsentRecord;
    preferences: GatewayPersonalizationPreferences;
  } {
    const studentId = request.authClaims?.sub ?? '';
    const result = this.studentService.withdrawConsent(studentId);
    this.recommendationService?.purgeForWithdrawnConsent(studentId);
    this.companionService?.purgeForWithdrawnConsent(studentId);
    this.analyticsService?.ingestEvent({
      eventName: 'consent.updated.v1',
      participantIdPseudonym: `pseudo-${studentId.slice(-6)}`,
      payload: {
        status: 'withdrawn',
        consentVersion: result.consent.consentVersion,
      },
    });
    return result;
  }

  @Get('profile')
  getProfile(@Req() request: AuthenticatedRequest): GatewayStudentProfile {
    const studentId = request.authClaims?.sub ?? '';
    return this.studentService.getProfile(studentId);
  }

  @Put('profile')
  updateProfile(
    @Req() request: AuthenticatedRequest,
    @Body() body?: Record<string, unknown>,
  ): GatewayStudentProfile {
    const studentId = request.authClaims?.sub ?? '';
    return this.studentService.updateProfile(studentId, body ?? {});
  }

  @Get('personalization-preferences')
  getPreferences(
    @Req() request: AuthenticatedRequest,
  ): GatewayPersonalizationPreferences {
    const studentId = request.authClaims?.sub ?? '';
    return this.studentService.getPreferences(studentId);
  }

  @Put('personalization-preferences')
  updatePreferences(
    @Req() request: AuthenticatedRequest,
    @Body()
    body?: {
      allowPersonalization?: boolean;
      allowOptionalWellbeingContext?: boolean;
      preferredTone?: PreferredTone;
    },
  ): GatewayPersonalizationPreferences {
    const studentId = request.authClaims?.sub ?? '';
    return this.studentService.updatePreferences(studentId, body);
  }
}


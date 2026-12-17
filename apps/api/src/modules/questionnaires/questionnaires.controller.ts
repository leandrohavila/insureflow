import {
  Body,
  Controller,
  Delete,
  Get,
  Logger,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import type { JwtAccessPayload } from '../../common/interfaces/jwt-payload.interface';
import type { BusinessUnitActor } from '../../common/utils/business-unit-acl.util';
import {
  CreateQuestionnaireFieldDto,
  CreateQuestionnaireShareDto,
  CreateQuestionnaireSubmissionDto,
  CreateQuestionnaireTemplateDto,
  ListQuestionnaireSubmissionsQueryDto,
  ListQuestionnaireTemplatesQueryDto,
  QUESTIONNAIRE_ORIGINS,
  QUESTIONNAIRE_SUBMISSION_MODES,
  QUESTIONNAIRE_SUBMISSION_STATUSES,
  QUESTIONNAIRE_TEMPLATE_STATUSES,
  UpdateQuestionnaireFieldDto,
  UpdateQuestionnaireSubmissionDto,
  UpdateQuestionnaireTemplateDto,
} from './dto/questionnaire.dto';
import { QuestionnairesService } from './questionnaires.service';

@ApiTags('questionnaires')
@ApiBearerAuth('access-token')
@Controller('questionnaires')
export class QuestionnairesController {
  private readonly logger = new Logger(QuestionnairesController.name);

  constructor(private readonly questionnaires: QuestionnairesService) {}

  private actorFrom(user: JwtAccessPayload): BusinessUnitActor {
    return {
      userId: user.sub,
      tenantId: user.tenantId,
      roles: user.roles,
      permissions: user.permissions,
      currentBusinessUnitId: user.currentBusinessUnitId,
    };
  }

  @Get('template-suggestions')
  @RequirePermissions('questionnaires:view')
  @ApiOperation({
    summary: 'Sugerir templates compatíveis com o produto e a unidade do lead',
  })
  @ApiQuery({ name: 'leadId', required: true })
  suggestTemplates(
    @CurrentUser() user: JwtAccessPayload,
    @Query('leadId') leadId: string,
  ) {
    return this.questionnaires.suggestTemplatesForLead(
      user.tenantId,
      leadId,
      this.actorFrom(user),
    );
  }

  @Post('intelligent-forms/:branch')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({
    summary: 'Garantir o formulário interno versionado de um ramo',
  })
  @ApiParam({ name: 'branch', enum: ['auto', 'residencial', 'empresarial'] })
  ensureIntelligentForm(
    @CurrentUser() user: JwtAccessPayload,
    @Param('branch') branch: string,
  ) {
    return this.questionnaires.ensureIntelligentForm(
      user.tenantId,
      branch,
      user.sub,
    );
  }

  @Get('templates')
  @RequirePermissions('questionnaires:view')
  @ApiOperation({ summary: 'Listar templates de questionário do tenant' })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: QUESTIONNAIRE_TEMPLATE_STATUSES,
  })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  findTemplates(
    @CurrentUser() user: JwtAccessPayload,
    @Query() query: ListQuestionnaireTemplatesQueryDto,
  ) {
    return this.questionnaires.findTemplates(user.tenantId, query);
  }

  @Get('templates/:id')
  @RequirePermissions('questionnaires:view')
  @ApiOperation({ summary: 'Detalhe do template de questionário do tenant' })
  @ApiParam({ name: 'id', description: 'ID do template' })
  findTemplate(@CurrentUser() user: JwtAccessPayload, @Param('id') id: string) {
    return this.questionnaires.findTemplate(user.tenantId, id);
  }

  @Post('templates')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({ summary: 'Criar template de questionário no tenant' })
  createTemplate(
    @CurrentUser() user: JwtAccessPayload,
    @Body() dto: CreateQuestionnaireTemplateDto,
  ) {
    return this.questionnaires.createTemplate(user.tenantId, dto, user.sub);
  }

  @Patch('templates/:id')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({ summary: 'Atualizar template de questionário do tenant' })
  @ApiParam({ name: 'id', description: 'ID do template' })
  updateTemplate(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') id: string,
    @Body() dto: UpdateQuestionnaireTemplateDto,
  ) {
    return this.questionnaires.updateTemplate(user.tenantId, id, dto);
  }

  @Delete('templates/:id')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({
    summary:
      'Excluir template sem respostas ou arquivar quando já houver histórico',
  })
  @ApiParam({ name: 'id', description: 'ID do template' })
  deleteTemplate(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') id: string,
  ) {
    return this.questionnaires.deleteTemplate(user.tenantId, id);
  }

  @Post('templates/:id/fields')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({ summary: 'Adicionar campo ao template de questionário' })
  @ApiParam({ name: 'id', description: 'ID do template' })
  createField(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') templateId: string,
    @Body() dto: CreateQuestionnaireFieldDto,
  ) {
    return this.questionnaires.createField(user.tenantId, templateId, dto);
  }

  @Get('templates/:id/fields')
  @RequirePermissions('questionnaires:view')
  @ApiOperation({ summary: 'Listar campos do template de questionário' })
  @ApiParam({ name: 'id', description: 'ID do template' })
  findFields(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') templateId: string,
  ) {
    return this.questionnaires.findFields(user.tenantId, templateId);
  }

  @Get('templates/:id/fields/:fieldId')
  @RequirePermissions('questionnaires:view')
  @ApiOperation({ summary: 'Detalhe do campo do template de questionário' })
  @ApiParam({ name: 'id', description: 'ID do template' })
  @ApiParam({ name: 'fieldId', description: 'ID do campo' })
  findField(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') templateId: string,
    @Param('fieldId') fieldId: string,
  ) {
    return this.questionnaires.findField(user.tenantId, templateId, fieldId);
  }

  @Patch('templates/:id/fields/:fieldId')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({ summary: 'Atualizar campo do template de questionário' })
  @ApiParam({ name: 'id', description: 'ID do template' })
  @ApiParam({ name: 'fieldId', description: 'ID do campo' })
  updateField(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') templateId: string,
    @Param('fieldId') fieldId: string,
    @Body() dto: UpdateQuestionnaireFieldDto,
  ) {
    return this.questionnaires.updateField(
      user.tenantId,
      templateId,
      fieldId,
      dto,
    );
  }

  @Delete('templates/:id/fields/:fieldId')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({ summary: 'Excluir campo do template de questionário' })
  @ApiParam({ name: 'id', description: 'ID do template' })
  @ApiParam({ name: 'fieldId', description: 'ID do campo' })
  deleteField(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') templateId: string,
    @Param('fieldId') fieldId: string,
  ) {
    return this.questionnaires.deleteField(user.tenantId, templateId, fieldId);
  }

  @Post('templates/:id/versions')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({
    summary: 'Publicar uma versão imutável do modelo de questionário',
  })
  @ApiParam({ name: 'id', description: 'ID do template' })
  publishTemplateVersion(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') id: string,
  ) {
    return this.questionnaires.publishTemplateVersion(
      user.tenantId,
      id,
      user.sub,
    );
  }

  @Get('templates/:id/versions')
  @RequirePermissions('questionnaires:view')
  @ApiOperation({ summary: 'Listar versões publicadas do modelo' })
  @ApiParam({ name: 'id', description: 'ID do template' })
  listTemplateVersions(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') id: string,
  ) {
    return this.questionnaires.listTemplateVersions(user.tenantId, id);
  }

  @Post('templates/:id/versions/:versionId/restore')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({
    summary:
      'Restaurar snapshot de versão anterior sem apagar o histórico (cria novas versões)',
  })
  @ApiParam({ name: 'id', description: 'ID do template' })
  @ApiParam({ name: 'versionId', description: 'ID da versão a restaurar' })
  restoreTemplateVersion(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') id: string,
    @Param('versionId') versionId: string,
  ) {
    return this.questionnaires.restoreTemplateVersion(
      user.tenantId,
      id,
      versionId,
      user.sub,
    );
  }

  @Get('submissions')
  @RequirePermissions('questionnaires:view')
  @ApiOperation({ summary: 'Listar respostas de questionário do tenant' })
  @ApiQuery({ name: 'templateId', required: false })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: QUESTIONNAIRE_SUBMISSION_STATUSES,
  })
  @ApiQuery({ name: 'origin', required: false, enum: QUESTIONNAIRE_ORIGINS })
  @ApiQuery({
    name: 'mode',
    required: false,
    enum: QUESTIONNAIRE_SUBMISSION_MODES,
  })
  @ApiQuery({ name: 'leadId', required: false })
  @ApiQuery({ name: 'customerId', required: false })
  @ApiQuery({ name: 'dealId', required: false })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  findSubmissions(
    @CurrentUser() user: JwtAccessPayload,
    @Req() request: Request,
    @Query() query: ListQuestionnaireSubmissionsQueryDto,
  ) {
    if (process.env.BUG003_DEBUG === 'true') {
      this.logger.warn(
        `[BUG-003] GET submissions rawQuery=${JSON.stringify(request.query)} validated=${JSON.stringify(query)}`,
      );
    }
    return this.questionnaires.findSubmissions(
      user.tenantId,
      query,
      this.actorFrom(user),
    );
  }

  @Get('submissions/:id')
  @RequirePermissions('questionnaires:view')
  @ApiOperation({ summary: 'Detalhe da resposta de questionário do tenant' })
  @ApiParam({ name: 'id', description: 'ID da resposta' })
  findSubmission(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') id: string,
  ) {
    return this.questionnaires.findSubmission(
      user.tenantId,
      id,
      this.actorFrom(user),
    );
  }

  @Post('submissions')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({ summary: 'Criar resposta de questionário no tenant' })
  createSubmission(
    @CurrentUser() user: JwtAccessPayload,
    @Body() dto: CreateQuestionnaireSubmissionDto,
  ) {
    return this.questionnaires.createSubmission(
      user.tenantId,
      dto,
      user.sub,
      this.actorFrom(user),
    );
  }

  @Patch('submissions/:id')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({ summary: 'Atualizar resposta de questionário do tenant' })
  @ApiParam({ name: 'id', description: 'ID da resposta' })
  updateSubmission(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') id: string,
    @Body() dto: UpdateQuestionnaireSubmissionDto,
  ) {
    return this.questionnaires.updateSubmission(
      user.tenantId,
      id,
      dto,
      user.sub,
      this.actorFrom(user),
    );
  }

  @Delete('submissions/:id')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({ summary: 'Excluir resposta de questionário do tenant' })
  @ApiParam({ name: 'id', description: 'ID da resposta' })
  deleteSubmission(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') id: string,
  ) {
    return this.questionnaires.deleteSubmission(
      user.tenantId,
      id,
      this.actorFrom(user),
    );
  }

  @Post('submissions/:id/shares')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({
    summary:
      'Preparar compartilhamento externo. O token aleatório é devolvido uma vez e só o hash é persistido.',
  })
  @ApiParam({ name: 'id', description: 'ID da resposta' })
  createShare(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') id: string,
    @Body() dto: CreateQuestionnaireShareDto,
  ) {
    return this.questionnaires.createShare(
      user.tenantId,
      id,
      dto,
      user.sub,
      this.actorFrom(user),
    );
  }

  @Get('submissions/:id/shares')
  @RequirePermissions('questionnaires:view')
  @ApiOperation({
    summary: 'Listar compartilhamentos da resposta, sem o token',
  })
  @ApiParam({ name: 'id', description: 'ID da resposta' })
  listShares(@CurrentUser() user: JwtAccessPayload, @Param('id') id: string) {
    return this.questionnaires.listShares(
      user.tenantId,
      id,
      this.actorFrom(user),
    );
  }

  @Post('submissions/:id/revisions')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({
    summary:
      'Criar uma nova resposta de correção sem alterar o questionário concluído nem o lead',
  })
  @ApiParam({ name: 'id', description: 'ID da resposta concluída' })
  reviseSubmission(
    @CurrentUser() user: JwtAccessPayload,
    @Param('id') id: string,
  ) {
    return this.questionnaires.reviseSubmission(
      user.tenantId,
      id,
      user.sub,
      this.actorFrom(user),
    );
  }

  @Post('shares/:shareId/revoke')
  @RequirePermissions('questionnaires:manage')
  @ApiOperation({ summary: 'Revogar um compartilhamento externo' })
  @ApiParam({ name: 'shareId', description: 'ID do compartilhamento' })
  revokeShare(
    @CurrentUser() user: JwtAccessPayload,
    @Param('shareId') shareId: string,
  ) {
    return this.questionnaires.revokeShare(
      user.tenantId,
      shareId,
      user.sub,
      this.actorFrom(user),
    );
  }
}

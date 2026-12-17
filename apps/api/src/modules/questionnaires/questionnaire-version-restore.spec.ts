import { BadRequestException, NotFoundException } from '@nestjs/common';

import { QuestionnairesService } from './questionnaires.service';
import type { PrismaService } from '../../infrastructure/prisma/prisma.service';

const tenantId = 'tenant-1';
const otherTenantId = 'tenant-2';

describe('QuestionnairesService.restoreTemplateVersion', () => {
  function createHarness() {
    const fields = [
      {
        id: 'field-current',
        key: 'name',
        label: 'Nome atual',
        type: 'TEXT',
        required: true,
        order: 0,
        placeholder: null,
        helpText: null,
        options: null,
        validation: null,
        settings: { section: 'dados' },
      },
    ];

    const template = {
      id: 'tpl-1',
      tenantId,
      name: 'Template',
      description: null,
      status: 'active',
      version: 2,
      branch: 'auto',
      businessUnitId: null,
      settings: { branch: 'auto', engineVersion: 2 },
      fields,
      createdAt: new Date('2026-08-01T00:00:00.000Z'),
      updatedAt: new Date('2026-08-01T00:00:00.000Z'),
      _count: { submissions: 0 },
    };

    const oldDefinition = {
      schemaVersion: 1,
      branch: 'auto',
      sections: [{ key: 'dados', title: 'Dados', required: false }],
      fields: [
        {
          key: 'cpf',
          label: 'CPF antigo',
          type: 'TEXT',
          required: true,
          order: 0,
          sectionKey: 'dados',
          placeholder: null,
          helpText: null,
          options: null,
          validation: null,
          settings: { section: 'dados' },
        },
      ],
    };

    const versionFindFirst = jest.fn().mockImplementation(({ where }) => {
      if (where.tenantId !== tenantId) return Promise.resolve(null);
      if (where.id === 'ver-old') {
        return Promise.resolve({
          id: 'ver-old',
          versionNumber: 1,
          definition: oldDefinition,
        });
      }
      if (where.id) {
        return Promise.resolve(null);
      }
      if (where.templateId === 'tpl-1') {
        return Promise.resolve({
          id: 'ver-latest',
          versionNumber: template.version,
          definition: oldDefinition,
        });
      }
      return Promise.resolve(null);
    });

    const fieldDeleteMany = jest.fn().mockImplementation(() => {
      fields.length = 0;
      return Promise.resolve({ count: 1 });
    });
    const fieldCreateMany = jest.fn().mockImplementation(({ data }) => {
      fields.push(
        ...data.map(
          (
            row: {
              key: string;
              label: string;
              type: string;
              required: boolean;
              order: number;
              placeholder: string | null;
              helpText: string | null;
              options?: unknown;
              validation?: unknown;
              settings: unknown;
            },
            index: number,
          ) => ({
            id: `field-${index}`,
            key: row.key,
            label: row.label,
            type: row.type,
            required: row.required,
            order: row.order,
            placeholder: row.placeholder,
            helpText: row.helpText,
            options: row.options ?? null,
            validation: row.validation ?? null,
            settings: row.settings ?? {},
          }),
        ),
      );
      return Promise.resolve({ count: data.length });
    });
    const templateUpdate = jest.fn().mockImplementation(({ data }) => {
      Object.assign(template, data);
      return Promise.resolve({ ...template, fields: [...fields] });
    });
    const versionCreate = jest.fn().mockImplementation(({ data }) => {
      template.version = data.versionNumber;
      return Promise.resolve({
        id: `ver-${data.versionNumber}`,
        publishedAt: new Date('2026-11-21T12:00:00.000Z'),
        createdAt: new Date('2026-11-21T12:00:00.000Z'),
        ...data,
      });
    });
    const auditCreate = jest.fn().mockResolvedValue({ id: 'audit-1' });
    const templateFindFirst = jest.fn().mockImplementation(({ where }) => {
      if (where.tenantId !== tenantId || where.id !== 'tpl-1') {
        return Promise.resolve(null);
      }
      return Promise.resolve({
        ...template,
        fields: [...fields],
      });
    });

    const prisma = {
      questionnaireTemplate: {
        findFirst: templateFindFirst,
        update: templateUpdate,
      },
      questionnaireTemplateVersion: {
        findFirst: versionFindFirst,
        create: versionCreate,
      },
      questionnaireField: {
        deleteMany: fieldDeleteMany,
        createMany: fieldCreateMany,
      },
      auditLog: { create: auditCreate },
      $transaction: jest.fn((arg: unknown) => {
        if (typeof arg === 'function') {
          return (arg as (tx: unknown) => unknown)(prisma);
        }
        return Promise.all(arg as Array<Promise<unknown>>);
      }),
    } as unknown as PrismaService;

    const service = new QuestionnairesService(
      prisma,
      { touchLastContact: jest.fn() } as never,
      { publish: jest.fn() } as never,
      { syncComparisonFromSubmission: jest.fn() } as never,
      {
        assertLeadVisible: jest.fn(),
        assertCustomerVisible: jest.fn(),
        assertDealVisible: jest.fn(),
        resolveIds: jest.fn(),
        resolveRecordIds: jest.fn(),
      } as never,
    );

    const submissionFindMany = jest.fn();
    const submissionUpdate = jest.fn();
    const submissionDelete = jest.fn();
    Object.assign(prisma as object, {
      questionnaireSubmission: {
        findMany: submissionFindMany,
        update: submissionUpdate,
        delete: submissionDelete,
        findFirst: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
      },
    });

    return {
      service,
      fieldDeleteMany,
      fieldCreateMany,
      versionCreate,
      auditCreate,
      template,
      versionFindFirst,
      submissionFindMany,
      submissionUpdate,
      submissionDelete,
      prisma,
    };
  }

  it('restaura snapshot antigo publicando histórico e nova versão', async () => {
    const {
      service,
      fieldDeleteMany,
      fieldCreateMany,
      versionCreate,
      auditCreate,
      submissionFindMany,
      submissionUpdate,
      submissionDelete,
    } = createHarness();

    const result = await service.restoreTemplateVersion(
      tenantId,
      'tpl-1',
      'ver-old',
      'user-1',
    );

    expect(fieldDeleteMany).toHaveBeenCalledWith({
      where: { tenantId, templateId: 'tpl-1' },
    });
    expect(fieldCreateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.arrayContaining([
          expect.objectContaining({ key: 'cpf', label: 'CPF antigo' }),
        ]),
      }),
    );
    expect(versionCreate.mock.calls.length).toBeGreaterThanOrEqual(2);
    expect(auditCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'questionnaire_template.version_restored',
        }),
      }),
    );
    expect(result.restoredFrom.versionNumber).toBe(1);
    expect(result.template.id).toBe('tpl-1');
    // Respostas existentes não entram no caminho de restore.
    expect(submissionFindMany).not.toHaveBeenCalled();
    expect(submissionUpdate).not.toHaveBeenCalled();
    expect(submissionDelete).not.toHaveBeenCalled();
  });

  it('bloqueia restaurar a versão atual', async () => {
    const { service, template } = createHarness();
    template.version = 1;

    await expect(
      service.restoreTemplateVersion(tenantId, 'tpl-1', 'ver-old', 'user-1'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('não restaura versão de outro tenant', async () => {
    const { service } = createHarness();

    await expect(
      service.restoreTemplateVersion(
        otherTenantId,
        'tpl-1',
        'ver-old',
        'user-other',
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rejeita versão inexistente', async () => {
    const { service } = createHarness();

    await expect(
      service.restoreTemplateVersion(
        tenantId,
        'tpl-1',
        'ver-missing',
        'user-1',
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rejeita snapshot inválido ou vazio', async () => {
    const { service, versionFindFirst } = createHarness();
    versionFindFirst.mockImplementationOnce(({ where }) => {
      if (where.id === 'ver-bad') {
        return Promise.resolve({
          id: 'ver-bad',
          versionNumber: 1,
          definition: { schemaVersion: 1, sections: [], fields: [] },
        });
      }
      return Promise.resolve(null);
    });

    await expect(
      service.restoreTemplateVersion(tenantId, 'tpl-1', 'ver-bad', 'user-1'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('não restaura versão de outro template do mesmo tenant', async () => {
    const { service, versionFindFirst } = createHarness();
    versionFindFirst.mockImplementationOnce(({ where }) => {
      // where inclui templateId do request; versão de outro template não bate.
      if (where.templateId !== 'tpl-1') return Promise.resolve(null);
      if (where.id === 'ver-other-tpl') return Promise.resolve(null);
      return Promise.resolve(null);
    });

    await expect(
      service.restoreTemplateVersion(
        tenantId,
        'tpl-1',
        'ver-other-tpl',
        'user-1',
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});

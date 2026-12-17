import { CommercialAgendaService } from './commercial-agenda.service';

function prismaWith(overrides: Record<string, unknown>) {
  return {
    activity: { findMany: jest.fn().mockResolvedValue([]) },
    leadFollowUp: { findMany: jest.fn().mockResolvedValue([]) },
    policyRenewal: { findMany: jest.fn().mockResolvedValue([]) },
    lead: {
      findMany: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(0),
    },
    deal: { findMany: jest.fn().mockResolvedValue([]) },
    ...overrides,
  };
}

describe('CommercialAgendaService fixture isolada', () => {
  it('devolve só os 200 vencimentos mais antigos quando há mais de 200 registros', async () => {
    const base = new Date(2026, 0, 1, 9, 0, 0).getTime();
    const rows = Array.from({ length: 205 }, (_, index) => ({
      id: `fu-${index}`,
      type: 'TASK',
      scheduledAt: new Date(base + index * 60_000),
      status: 'PENDING',
      leadId: 'lead-1',
      lead: { id: 'lead-1', name: 'Lead Fixture' },
      assignedUserId: 'user-1',
      assignedUser: { id: 'user-1', name: 'Ana Costa' },
    }));
    const prisma = prismaWith({
      leadFollowUp: { findMany: jest.fn().mockResolvedValue(rows) },
    });
    const service = new CommercialAgendaService(prisma as never);
    const result = await service.list('tenant-fixture', { limit: 200 });

    expect(result.data).toHaveLength(200);
    expect(result.data[0]?.id).toBe('follow_up:fu-0');
    expect(result.data[199]?.id).toBe('follow_up:fu-199');
    expect(result.data.some((item) => item.id === 'follow_up:fu-204')).toBe(
      false,
    );
    expect(result.data.every((item) => 'product' in item)).toBe(true);
  });

  it('omite reativação sem vencimento e preserva o produto da renovação', async () => {
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(23, 30, 0, 0);
    const today = new Date(now);
    today.setHours(0, 15, 0, 0);
    const prisma = prismaWith({
      policyRenewal: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'ren-1',
            endDate: today,
            status: 'RENEWAL_PENDING',
            customerId: 'cus-1',
            customer: { id: 'cus-1', name: 'Cliente Fixture' },
            dealId: null,
            assignedUserId: 'user-1',
            assignedUser: { name: 'Ana Costa' },
            product: 'Seguro Auto',
          },
        ]),
      },
      lead: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'sem-data',
            name: 'Sem vencimento',
            nextReactivationAt: null,
            ownerUserId: null,
            ownerUser: null,
          },
          {
            id: 'ontem',
            name: 'Reativação de ontem',
            nextReactivationAt: yesterday,
            ownerUserId: 'user-1',
            ownerUser: { name: 'Ana Costa' },
          },
          {
            id: 'hoje',
            name: 'Reativação de hoje',
            nextReactivationAt: today,
            ownerUserId: 'user-1',
            ownerUser: { name: 'Ana Costa' },
          },
        ]),
        count: jest.fn().mockResolvedValue(0),
      },
    });
    const service = new CommercialAgendaService(prisma as never);
    const result = await service.list('tenant-fixture', { limit: 50 });
    const ids = result.data.map((item) => item.id);

    expect(ids).not.toContain('reactivation:sem-data');
    expect(
      result.data.find((item) => item.id === 'renewal:ren-1')?.product,
    ).toBe('Seguro Auto');
    expect(
      result.data.find((item) => item.id === 'reactivation:ontem')?.status,
    ).toBe('overdue');
    expect(
      result.data.find((item) => item.id === 'reactivation:hoje')?.status,
    ).toBe('today');
  });
});

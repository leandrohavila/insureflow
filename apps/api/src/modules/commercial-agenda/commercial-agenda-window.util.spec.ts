import { inAgendaWindow } from './commercial-agenda-window.util';

describe('inAgendaWindow', () => {
  const now = new Date('2026-09-01T15:00:00');

  it('classifica hoje', () => {
    expect(inAgendaWindow(new Date('2026-09-01T09:00:00'), 'today', now)).toBe(
      true,
    );
    expect(inAgendaWindow(new Date('2026-08-31T23:00:00'), 'today', now)).toBe(
      false,
    );
  });

  it('separa a virada do dia no fuso local', () => {
    const midnight = new Date(2026, 8, 1, 0, 30, 0);
    expect(
      inAgendaWindow(new Date(2026, 8, 1, 0, 10, 0), 'today', midnight),
    ).toBe(true);
    expect(
      inAgendaWindow(new Date(2026, 7, 31, 23, 50, 0), 'overdue', midnight),
    ).toBe(true);
    expect(
      inAgendaWindow(new Date(2026, 7, 31, 23, 50, 0), 'today', midnight),
    ).toBe(false);
  });

  it('classifica atrasados', () => {
    expect(
      inAgendaWindow(new Date('2026-08-31T10:00:00'), 'overdue', now),
    ).toBe(true);
    expect(
      inAgendaWindow(new Date('2026-09-01T08:00:00'), 'overdue', now),
    ).toBe(false);
  });

  it('classifica próximos 7 dias', () => {
    expect(inAgendaWindow(new Date('2026-09-06T10:00:00'), 'next7', now)).toBe(
      true,
    );
    expect(inAgendaWindow(new Date('2026-09-10T10:00:00'), 'next7', now)).toBe(
      false,
    );
    expect(inAgendaWindow(new Date('2027-03-15T14:00:00'), 'next7', now)).toBe(
      false,
    );
  });

  it('classifica próximos 30 dias e futuro', () => {
    expect(inAgendaWindow(new Date('2026-09-20T10:00:00'), 'next30', now)).toBe(
      true,
    );
    expect(inAgendaWindow(new Date('2027-03-15T14:00:00'), 'next30', now)).toBe(
      false,
    );
    expect(inAgendaWindow(new Date('2027-03-15T14:00:00'), 'future', now)).toBe(
      true,
    );
  });
});

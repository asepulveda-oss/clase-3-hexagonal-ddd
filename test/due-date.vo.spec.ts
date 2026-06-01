/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📄 ARCHIVO: due-date.vo.spec.ts
 * 🎯 ROL: Test PURO de un Value Object (DueDate). Sin Nest. Sin BD.
 *
 * 📘 EXPLICACIÓN:
 * Un VO concentra una regla; testearlo es trivial y rapidísimo. Verificamos:
 *   - create() rechaza fechas pasadas (regla 4 del contrato).
 *   - reconstitute() NO revalida (una fecha vencida guardada es legítima).
 *   - isOverdue() calcula correctamente respecto a un "ahora" inyectado.
 *
 * Inyectamos `now` para que el test sea determinista (no depende del reloj).
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DueDate } from '../src/tasks/domain/value-objects/due-date.vo';
import { DueDateInPastError } from '../src/tasks/domain/errors/due-date-in-past.error';

describe('DueDate (Value Object)', () => {
  const now = new Date('2026-05-22T12:00:00.000Z');

  it('create() acepta una fecha futura', () => {
    const future = new Date('2026-05-23T12:00:00.000Z');
    const dd = DueDate.create(future, now);
    expect(dd.value.getTime()).toBe(future.getTime());
    expect(dd.isOverdue(now)).toBe(false);
  });

  it('create() RECHAZA una fecha pasada', () => {
    const past = new Date('2026-05-21T12:00:00.000Z');
    expect(() => DueDate.create(past, now)).toThrow(DueDateInPastError);
  });

  it('reconstitute() NO revalida fechas pasadas (dato legítimo de la BD)', () => {
    const past = new Date('2026-05-21T12:00:00.000Z');
    const dd = DueDate.reconstitute(past);
    expect(dd.value.getTime()).toBe(past.getTime());
    // Una fecha rehidratada que ya pasó simplemente está vencida.
    expect(dd.isOverdue(now)).toBe(true);
  });

  it('isOverdue() detecta vencimiento respecto al "ahora" dado', () => {
    const dd = DueDate.reconstitute(new Date('2026-05-22T11:59:59.000Z'));
    expect(dd.isOverdue(now)).toBe(true);
  });
});

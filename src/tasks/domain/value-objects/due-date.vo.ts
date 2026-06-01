/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Value Objects)
 * 📄 ARCHIVO: due-date.vo.ts
 * 🎯 RESPONSABILIDAD: encapsular la fecha de vencimiento de una tarea Y la
 *    regla de negocio asociada: NO se puede asignar una fecha en el pasado.
 *    También calcula isOverdue() (si ya venció respecto a "ahora").
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Aceptar una fecha pasada al ASIGNARSE (factory create()).
 *   - Importar class-validator, @nestjs/* ni TypeORM.
 *   - Tener setters (es inmutable).
 *
 * 💡 POR QUÉ:
 *   - En la CLASE 2 (referencia) el dueDate viajaba como un `Date` suelto, sin
 *     ninguna regla: nada impedía guardar una tarea con vencimiento ayer, y el
 *     cálculo de "vencida" se hacía a mano donde hiciera falta.
 *   - Ahora es un Value Object: la regla "no puede ser pasada" y el cálculo de
 *     "isOverdue" viven en el dominio, en un solo lugar.
 *
 * 🔑 Distinguimos dos caminos de construcción, como en todo agregado rico:
 *   - create(date)        → CREA una fecha NUEVA: valida que no sea pasada.
 *   - reconstitute(date)  → REHIDRATA desde la BD: NO revalida (lo guardado ya
 *                           fue válido en su momento; una fecha que "ya pasó"
 *                           sigue siendo un dato legítimo, simplemente overdue).
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DueDateInPastError } from '../errors/due-date-in-past.error';

export class DueDate {
  private constructor(public readonly value: Date) {}

  /**
   * Factory de ASIGNACIÓN (create/reschedule de la Task).
   * Valida la invariante: la fecha no puede estar en el pasado.
   */
  static create(date: Date, now: Date = new Date()): DueDate {
    if (date.getTime() < now.getTime()) {
      throw new DueDateInPastError(date);
    }
    return new DueDate(date);
  }

  /**
   * Factory de REHIDRATACIÓN (mapper desde la BD).
   * NO valida que sea pasada: un dueDate guardado puede haber vencido y eso
   * es legítimo (será isOverdue=true), no un estado inválido.
   */
  static reconstitute(date: Date): DueDate {
    return new DueDate(date);
  }

  /** El dominio decide qué significa "vencida": ya pasó respecto a ahora. */
  isOverdue(now: Date = new Date()): boolean {
    return this.value.getTime() < now.getTime();
  }

  equals(other: DueDate): boolean {
    return this.value.getTime() === other.value.getTime();
  }

  toString(): string {
    return this.value.toISOString();
  }
}

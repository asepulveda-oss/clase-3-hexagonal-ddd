/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Errors)
 * 📄 ARCHIVO: due-date-in-past.error.ts
 * 🎯 RESPONSABILIDAD: error de dominio cuando se intenta ASIGNAR una fecha de
 *    vencimiento en el pasado.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: conocer HTTP. El filtro lo mapeará a 400.
 *
 * 💡 POR QUÉ: lo lanza el VO DueDate.create(). En la CLASE 2 dueDate era un
 *    Date suelto sin reglas; ahora la regla "no puede ser pasada" es del
 *    dominio y tiene su propio error tipado.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainError } from './domain.error';

export class DueDateInPastError extends DomainError {
  constructor(public readonly date: Date) {
    super(`Due date cannot be in the past: ${date.toISOString()}`);
  }
}

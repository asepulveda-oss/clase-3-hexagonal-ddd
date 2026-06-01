/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Errors)
 * 📄 ARCHIVO: task-title-required.error.ts
 * 🎯 RESPONSABILIDAD: error de dominio cuando se intenta usar un título vacío
 *    (sirve para la Task y para cada Subtask).
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: conocer HTTP. El filtro lo mapeará a 400.
 *
 * 💡 POR QUÉ: lo lanza el VO TaskTitle.fromString(""). La regla "título no
 *    vacío" vive en el VO; este error solo le da identidad.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainError } from './domain.error';

export class TaskTitleRequiredError extends DomainError {
  constructor() {
    super('Task title is required and cannot be empty');
  }
}

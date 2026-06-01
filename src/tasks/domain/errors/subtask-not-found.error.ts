/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Errors)
 * 📄 ARCHIVO: subtask-not-found.error.ts
 * 🎯 RESPONSABILIDAD: error de dominio cuando se referencia una subtarea que no
 *    existe dentro del agregado Task.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: conocer HTTP. El filtro lo mapeará a 404.
 *
 * 💡 POR QUÉ: las subtareas se manipulan SIEMPRE a través del agregado
 *    (completeSubtask / removeSubtask). Si el id no pertenece al agregado,
 *    es el agregado quien debe rechazarlo, no el use case.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainError } from './domain.error';

export class SubtaskNotFoundError extends DomainError {
  constructor(public readonly subtaskId: string) {
    super(`Subtask with id "${subtaskId}" not found`);
  }
}

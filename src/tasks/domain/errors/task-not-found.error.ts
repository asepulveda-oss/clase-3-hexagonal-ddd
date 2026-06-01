/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Errors)
 * 📄 ARCHIVO: task-not-found.error.ts
 * 🎯 RESPONSABILIDAD: error de dominio cuando una tarea no existe.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: conocer HTTP. El filtro lo mapeará a 404.
 *
 * 💡 POR QUÉ: en la CLASE 2 el use case lanzaba NotFoundException de Nest
 *    (acoplando la application layer al framework). Ahora lanza este error de
 *    dominio y es el adaptador HTTP quien lo traduce.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainError } from './domain.error';

export class TaskNotFoundError extends DomainError {
  constructor(public readonly id: string) {
    super(`Task with id "${id}" not found`);
  }
}

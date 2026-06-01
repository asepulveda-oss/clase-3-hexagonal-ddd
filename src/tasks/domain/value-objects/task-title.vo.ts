/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Value Objects)
 * 📄 ARCHIVO: task-title.vo.ts
 * 🎯 RESPONSABILIDAD: encapsular la regla "un título es un string no vacío,
 *    sin espacios al inicio/fin y de hasta 200 caracteres". Sirve tanto para
 *    el título de la Task como para el título de cada Subtask.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Importar class-validator, @nestjs/* ni TypeORM.
 *   - Tener setters (es inmutable).
 *
 * 💡 POR QUÉ:
 *   - En la CLASE 2 esta regla estaba duplicada: en el DTO HTTP
 *     (@MinLength/@MaxLength), a veces en el use case, y en el frontend.
 *   - Ahora la regla VIVE EN UN SOLO LUGAR: el dominio. Si otro adaptador
 *     (CLI, una cola de mensajes) crea tareas, también la respeta gratis.
 *
 * El DTO HTTP igual conserva class-validator: es validación TEMPRANA (rechaza
 * requests basura antes de entrar a la app), pero la regla "verdadera" está
 * acá, en el dominio.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { TaskTitleRequiredError } from '../errors/task-title-required.error';

export class TaskTitle {
  static readonly MAX_LENGTH = 200;

  private constructor(public readonly value: string) {}

  static fromString(raw: string): TaskTitle {
    const trimmed = (raw ?? '').trim();
    if (trimmed.length === 0) {
      throw new TaskTitleRequiredError();
    }
    if (trimmed.length > TaskTitle.MAX_LENGTH) {
      throw new Error(
        `TaskTitle too long: max ${TaskTitle.MAX_LENGTH} chars, got ${trimmed.length}`,
      );
    }
    return new TaskTitle(trimmed);
  }

  equals(other: TaskTitle): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}

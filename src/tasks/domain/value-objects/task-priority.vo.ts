/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Value Objects)
 * 📄 ARCHIVO: task-priority.vo.ts
 * 🎯 RESPONSABILIDAD: encapsular la prioridad de una tarea (low | medium | high).
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Aceptar un valor fuera del conjunto permitido.
 *   - Importar nada de infraestructura.
 *
 * 💡 POR QUÉ:
 *   - En la CLASE 2 la prioridad era un string suelto y la validación dependía
 *     del DTO. Ahora es un Value Object: el conjunto de valores válidos es
 *     parte del dominio, no de la capa HTTP.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export type TaskPriorityValue = 'low' | 'medium' | 'high';

export class TaskPriority {
  private constructor(public readonly value: TaskPriorityValue) {}

  static medium(): TaskPriority {
    return new TaskPriority('medium');
  }

  static fromString(raw: string): TaskPriority {
    if (!['low', 'medium', 'high'].includes(raw)) {
      throw new Error(`Invalid TaskPriority: "${raw}"`);
    }
    return new TaskPriority(raw as TaskPriorityValue);
  }

  equals(other: TaskPriority): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}

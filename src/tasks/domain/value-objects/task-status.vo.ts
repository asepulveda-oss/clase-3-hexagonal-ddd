/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Value Objects)
 * 📄 ARCHIVO: task-status.vo.ts
 * 🎯 RESPONSABILIDAD: modelar el estado de una tarea Y sus transiciones
 *    válidas. El VO es el GUARDIÁN de la máquina de estados.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Aceptar un valor fuera de los 4 estados permitidos.
 *   - Importar nada de infraestructura.
 *
 * 💡 POR QUÉ — acá empieza la magia del modelado:
 *
 *   - En la CLASE 2, `status` era un string suelto. Cualquier use case podía
 *     hacer `task.status = 'lo que sea'`. Las reglas estaban dispersas en ifs.
 *   - Ahora es un Value Object que solo acepta los 4 valores válidos y
 *     codifica las transiciones permitidas en TIPOS, no en comentarios:
 *
 *       pending      → in_progress | completed | cancelled
 *       in_progress  → completed | cancelled
 *       completed    → (terminal)
 *       cancelled    → (terminal)
 *
 * El agregado Task usa transitionTo() para mover el estado de forma segura.
 * (En la CLASE 2 esta regla de transición vivía en el use case; ahora vive
 * en el dominio, dentro de este VO.)
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { InvalidTaskStatusTransitionError } from '../errors/invalid-task-status-transition.error';

export type TaskStatusValue =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export class TaskStatus {
  private static readonly TRANSITIONS: Record<
    TaskStatusValue,
    readonly TaskStatusValue[]
  > = {
    pending: ['in_progress', 'completed', 'cancelled'],
    in_progress: ['completed', 'cancelled'],
    completed: [],
    cancelled: [],
  };

  private constructor(public readonly value: TaskStatusValue) {}

  static pending(): TaskStatus {
    return new TaskStatus('pending');
  }

  static fromString(raw: string): TaskStatus {
    if (!['pending', 'in_progress', 'completed', 'cancelled'].includes(raw)) {
      throw new Error(`Invalid TaskStatus: "${raw}"`);
    }
    return new TaskStatus(raw as TaskStatusValue);
  }

  canTransitionTo(target: TaskStatusValue): boolean {
    return TaskStatus.TRANSITIONS[this.value].includes(target);
  }

  /** Devuelve un nuevo TaskStatus o lanza si la transición no es válida. */
  transitionTo(target: TaskStatusValue): TaskStatus {
    if (this.value === target) {
      return this; // idempotente: completar una completed no rompe nada.
    }
    if (!this.canTransitionTo(target)) {
      throw new InvalidTaskStatusTransitionError(this.value, target);
    }
    return new TaskStatus(target);
  }

  isTerminal(): boolean {
    return this.value === 'completed' || this.value === 'cancelled';
  }

  equals(other: TaskStatus): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}

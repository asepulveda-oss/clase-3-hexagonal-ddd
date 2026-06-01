/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain
 * 📄 ARCHIVO: subtask.entity.ts
 * 🎯 RESPONSABILIDAD: Subtask, una ENTIDAD INTERNA del agregado Task. Tiene
 *    identidad propia (id) y un estado (completed), pero NO es una raíz de
 *    agregado: vive y muere dentro de una Task.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Ser creada o mutada DESDE FUERA del agregado Task. Ningún use case ni
 *     controller debe hacer `new Subtask(...)` ni `subtask.complete()`. El
 *     único que la toca es la Task (addSubtask/completeSubtask/removeSubtask).
 *   - Importar @nestjs/*, TypeORM ni class-validator.
 *
 * 💡 POR QUÉ:
 *   - El dominio de la referencia (Clase 2) NO tenía subtareas. Las agregamos
 *     como entidad interna porque la INVARIANTE ESTRELLA ("no completar una
 *     Task con subtareas pendientes") necesita que el agregado controle el
 *     estado de TODAS sus subtareas como una sola unidad de consistencia.
 *   - Que el constructor sea `private` y se exponga vía factories obliga a que
 *     toda Subtask nazca válida (título no vacío).
 *
 * 🔑 Factories:
 *   - create(title) → subtarea NUEVA: genera id, completed=false, valida título.
 *   - reconstitute(snapshot) → rehidrata desde la BD sin revalidar.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { v4 as uuidv4 } from 'uuid';
import { TaskTitle } from './value-objects/task-title.vo';
import { TaskId } from './value-objects/task-id.vo';

export interface SubtaskSnapshot {
  id: string;
  title: string;
  completed: boolean;
}

export class Subtask {
  private constructor(
    private readonly _id: TaskId,
    private _title: TaskTitle,
    private _completed: boolean,
  ) {}

  /** Factory de CREACIÓN. Llamada SOLO por Task.addSubtask(). */
  static create(title: string): Subtask {
    return new Subtask(
      TaskId.fromString(uuidv4()),
      TaskTitle.fromString(title),
      false,
    );
  }

  /** Factory de REHIDRATACIÓN. Llamada SOLO por el mapper / Task.reconstitute(). */
  static reconstitute(snapshot: SubtaskSnapshot): Subtask {
    return new Subtask(
      TaskId.fromString(snapshot.id),
      TaskTitle.fromString(snapshot.title),
      snapshot.completed,
    );
  }

  // ── Comportamiento (interno al agregado) ──────────────────────────────────

  /** Marca la subtarea como completada. Idempotente. */
  markCompleted(): void {
    this._completed = true;
  }

  // ── Getters (solo lectura hacia fuera del agregado) ───────────────────────

  get id(): TaskId {
    return this._id;
  }
  get title(): TaskTitle {
    return this._title;
  }
  get isCompleted(): boolean {
    return this._completed;
  }

  toSnapshot(): SubtaskSnapshot {
    return {
      id: this._id.value,
      title: this._title.value,
      completed: this._completed,
    };
  }
}

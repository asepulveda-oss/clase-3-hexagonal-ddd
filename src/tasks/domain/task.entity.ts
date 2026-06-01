/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain
 * 📄 ARCHIVO: task.entity.ts
 * 🎯 RESPONSABILIDAD: AGGREGATE ROOT Task. Es el único punto de coherencia de
 *    TODAS las reglas del to-do: transiciones de estado, título válido, fecha
 *    de vencimiento no pasada y la INVARIANTE ESTRELLA de subtareas pendientes.
 *    Además ACUMULA los eventos de dominio que va produciendo.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Importar @nestjs/*, TypeORM ni class-validator.
 *   - Saber cómo se persiste o se serializa a JSON.
 *   - Exponer setters: NADIE muta el estado desde fuera (los campos son
 *     privados y solo hay getters de lectura).
 *
 * 💡 POR QUÉ — de anémico a rico:
 *
 *   - En la CLASE 2 esto era, en buena medida, un saco de campos y las reglas
 *     (transiciones, "no completar cancelada") vivían en los use cases.
 *   - Ahora la entidad ES SUS reglas. La regla de oro: TODA mutación pasa por
 *     un método del agregado. Nadie hace `task.status = 'completed'`. Punto.
 *
 *   Factories:
 *     Task.create(...)        → crea VÁLIDA o lanza; genera id, defaults.
 *     Task.reconstitute(...)  → rehidrata desde la BD SIN revalidar transiciones.
 *
 *   Comportamiento (cada método valida y, si corresponde, registra un evento):
 *     complete()        → reglas 1 (transición) + 2 (subtareas) + TaskCompletedEvent
 *     cancel()          → regla 1 + TaskCancelledEvent
 *     rename(), reprioritize(), reschedule(), changeDescription()
 *     addSubtask(title), completeSubtask(id), removeSubtask(id)
 *
 * 🔑 Eventos: el agregado los acumula en `_pendingEvents`. El use case los
 *    DRENA con pullDomainEvents() DESPUÉS de persistir y se los pasa al
 *    publisher. (Esto no existía en la Clase 2.)
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { v4 as uuidv4 } from 'uuid';
import { TaskId } from './value-objects/task-id.vo';
import { TaskTitle } from './value-objects/task-title.vo';
import { TaskStatus } from './value-objects/task-status.vo';
import { TaskPriority } from './value-objects/task-priority.vo';
import { DueDate } from './value-objects/due-date.vo';
import { Subtask, SubtaskSnapshot } from './subtask.entity';
import { DomainEvent } from './events/domain-event';
import { TaskCompletedEvent } from './events/task-completed.event';
import { TaskCancelledEvent } from './events/task-cancelled.event';
import { PendingSubtasksError } from './errors/pending-subtasks.error';
import { SubtaskNotFoundError } from './errors/subtask-not-found.error';

/** Snapshot plano del agregado completo (para mappers / serialización HTTP). */
export interface TaskSnapshot {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: Date | null;
  isOverdue: boolean;
  subtasks: SubtaskSnapshot[];
  createdAt: Date;
  updatedAt: Date;
}

/** Forma de rehidratación desde la BD (la usa el mapper). */
export interface TaskReconstituteSnapshot {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: Date | null;
  subtasks: SubtaskSnapshot[];
  createdAt: Date;
  updatedAt: Date;
}

export class Task {
  /** Eventos de dominio acumulados, pendientes de publicar. */
  private _pendingEvents: DomainEvent[] = [];

  private constructor(
    private readonly _id: TaskId,
    private _title: TaskTitle,
    private _description: string | null,
    private _status: TaskStatus,
    private _priority: TaskPriority,
    private _dueDate: DueDate | null,
    private _subtasks: Subtask[],
    private readonly _createdAt: Date,
    private _updatedAt: Date,
  ) {}

  // ─────────────────────────────── FACTORIES ──────────────────────────────

  /**
   * Factory para CREAR una tarea nueva (use case CreateTask).
   * Valida invariantes, asigna defaults (status pending, priority medium) y
   * genera id. La fecha de vencimiento, si viene, pasa por DueDate.create()
   * que rechaza fechas pasadas.
   */
  static create(input: {
    title: string;
    description?: string | null;
    priority?: TaskPriority;
    dueDate?: Date | null;
  }): Task {
    const now = new Date();
    return new Task(
      TaskId.fromString(uuidv4()),
      TaskTitle.fromString(input.title),
      input.description ?? null,
      TaskStatus.pending(),
      input.priority ?? TaskPriority.medium(),
      input.dueDate ? DueDate.create(input.dueDate, now) : null,
      [],
      now,
      now,
    );
  }

  /**
   * Factory para REHIDRATAR una tarea desde la BD (mapper).
   * No valida transiciones ni "fecha pasada": lo guardado ya fue válido en su
   * momento y una fecha vencida es un dato legítimo (isOverdue=true).
   */
  static reconstitute(snapshot: TaskReconstituteSnapshot): Task {
    return new Task(
      TaskId.fromString(snapshot.id),
      TaskTitle.fromString(snapshot.title),
      snapshot.description,
      TaskStatus.fromString(snapshot.status),
      TaskPriority.fromString(snapshot.priority),
      snapshot.dueDate ? DueDate.reconstitute(snapshot.dueDate) : null,
      snapshot.subtasks.map((s) => Subtask.reconstitute(s)),
      snapshot.createdAt,
      snapshot.updatedAt,
    );
  }

  // ─────────────────────────────── COMPORTAMIENTO ─────────────────────────

  /**
   * Completa la tarea. Aplica DOS reglas, en orden:
   *   1) Transición válida (la verifica TaskStatus.transitionTo()).
   *   2) INVARIANTE ESTRELLA: no puede haber subtareas pendientes.
   * Si pasa, registra TaskCompletedEvent.
   *
   * (En la CLASE 2 la regla de transición estaba en el use case; aquí vive en
   * el agregado, y la regla de subtareas ni siquiera existía.)
   */
  complete(): void {
    if (this._status.value === 'completed') {
      return; // idempotente
    }
    if (this.hasPendingSubtasks()) {
      throw new PendingSubtasksError();
    }
    this._status = this._status.transitionTo('completed');
    this.touch();
    this.record(new TaskCompletedEvent(this._id.value, this._title.value));
  }

  /** Cancela la tarea (regla de transición) y registra TaskCancelledEvent. */
  cancel(): void {
    if (this._status.value === 'cancelled') {
      return; // idempotente
    }
    this._status = this._status.transitionTo('cancelled');
    this.touch();
    this.record(new TaskCancelledEvent(this._id.value, this._title.value));
  }

  rename(newTitle: string): void {
    this._title = TaskTitle.fromString(newTitle);
    this.touch();
  }

  reprioritize(newPriority: TaskPriority): void {
    this._priority = newPriority;
    this.touch();
  }

  /** Reprograma el vencimiento. null lo limpia; una fecha pasa por DueDate.create(). */
  reschedule(newDueDate: Date | null): void {
    this._dueDate = newDueDate ? DueDate.create(newDueDate) : null;
    this.touch();
  }

  changeDescription(newDescription: string | null): void {
    this._description = newDescription;
    this.touch();
  }

  // ── Subtareas: SOLO el agregado las crea/muta ─────────────────────────────

  addSubtask(title: string): void {
    this._subtasks.push(Subtask.create(title));
    this.touch();
  }

  completeSubtask(subtaskId: string): void {
    const subtask = this.findSubtask(subtaskId);
    subtask.markCompleted();
    this.touch();
  }

  removeSubtask(subtaskId: string): void {
    const exists = this._subtasks.some((s) => s.id.value === subtaskId);
    if (!exists) {
      throw new SubtaskNotFoundError(subtaskId);
    }
    this._subtasks = this._subtasks.filter((s) => s.id.value !== subtaskId);
    this.touch();
  }

  private findSubtask(subtaskId: string): Subtask {
    const subtask = this._subtasks.find((s) => s.id.value === subtaskId);
    if (!subtask) {
      throw new SubtaskNotFoundError(subtaskId);
    }
    return subtask;
  }

  /** Soporte de la INVARIANTE ESTRELLA: ¿hay alguna subtarea sin completar? */
  private hasPendingSubtasks(): boolean {
    return this._subtasks.some((s) => !s.isCompleted);
  }

  private touch(): void {
    this._updatedAt = new Date();
  }

  // ── Eventos de dominio: acumular y drenar ─────────────────────────────────

  private record(event: DomainEvent): void {
    this._pendingEvents.push(event);
  }

  /**
   * Drena los eventos acumulados (y deja la lista vacía). El use case lo llama
   * tras persistir para entregárselos al publisher. Esto evita publicar dos
   * veces y garantiza "primero guardo, después aviso".
   */
  pullDomainEvents(): DomainEvent[] {
    const events = this._pendingEvents;
    this._pendingEvents = [];
    return events;
  }

  // ─────────────────────────────── GETTERS ────────────────────────────────

  get id(): TaskId {
    return this._id;
  }
  get title(): TaskTitle {
    return this._title;
  }
  get description(): string | null {
    return this._description;
  }
  get status(): TaskStatus {
    return this._status;
  }
  get priority(): TaskPriority {
    return this._priority;
  }
  get dueDate(): DueDate | null {
    return this._dueDate;
  }
  /** Copia defensiva: nadie muta la lista interna desde fuera. */
  get subtasks(): readonly Subtask[] {
    return [...this._subtasks];
  }
  get createdAt(): Date {
    return this._createdAt;
  }
  get updatedAt(): Date {
    return this._updatedAt;
  }

  /** ¿Está vencida? Lo decide el dominio, vía el VO DueDate. */
  isOverdue(now: Date = new Date()): boolean {
    return this._dueDate ? this._dueDate.isOverdue(now) : false;
  }

  /** Snapshot plano para mappers / serialización HTTP. */
  toSnapshot(): TaskSnapshot {
    return {
      id: this._id.value,
      title: this._title.value,
      description: this._description,
      status: this._status.value,
      priority: this._priority.value,
      dueDate: this._dueDate ? this._dueDate.value : null,
      isOverdue: this.isOverdue(),
      subtasks: this._subtasks.map((s) => s.toSnapshot()),
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Events)
 * 📄 ARCHIVO: task-cancelled.event.ts
 * 🎯 RESPONSABILIDAD: hecho de dominio "una tarea fue cancelada".
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: ejecutar efectos secundarios. Solo transporta.
 *
 * 💡 POR QUÉ: lo registra Task.cancel() tras validar la transición. Igual que
 *    TaskCompletedEvent, pero para el flujo de cancelación.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainEvent } from './domain-event';

export class TaskCancelledEvent extends DomainEvent {
  static readonly NAME = 'task.cancelled';

  constructor(
    public readonly taskId: string,
    public readonly title: string,
    occurredOn?: Date,
  ) {
    super(occurredOn);
  }

  eventName(): string {
    return TaskCancelledEvent.NAME;
  }
}

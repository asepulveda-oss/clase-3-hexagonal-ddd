/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Events)
 * 📄 ARCHIVO: task-completed.event.ts
 * 🎯 RESPONSABILIDAD: hecho de dominio "una tarea fue completada".
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: ejecutar efectos secundarios (mandar mail, log).
 *    El evento solo TRANSPORTA datos del hecho; los handlers reaccionan.
 *
 * 💡 POR QUÉ: lo registra Task.complete() después de validar las invariantes.
 *    Lleva los datos mínimos que un handler podría necesitar (id y título),
 *    sin arrastrar el agregado entero.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { DomainEvent } from './domain-event';

export class TaskCompletedEvent extends DomainEvent {
  static readonly NAME = 'task.completed';

  constructor(
    public readonly taskId: string,
    public readonly title: string,
    occurredOn?: Date,
  ) {
    super(occurredOn);
  }

  eventName(): string {
    return TaskCompletedEvent.NAME;
  }
}

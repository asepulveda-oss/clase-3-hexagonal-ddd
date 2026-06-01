/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure (Events)
 * 📄 ARCHIVO: task-completed.handler.ts
 * 🎯 RESPONSABILIDAD: REACCIONAR al evento de dominio TaskCompletedEvent. Por
 *    ahora solo hace logging, pero es el lugar donde mañana irían efectos como
 *    enviar un mail, registrar una métrica o avisar a otro bounded context.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Modificar el agregado ni decidir reglas de negocio. Un handler REACCIONA
 *     a algo que YA pasó; no cambia el pasado.
 *
 * 💡 POR QUÉ:
 *   - Este es el destino del flujo de eventos: agregado registra → use case
 *     drena y publica → publisher emite → handler reacciona. Lo importante es
 *     que el agregado y el use case NO conocen este handler: el acoplamiento se
 *     rompió. Agregar más reacciones es agregar más handlers, sin tocar el core.
 *   - Nada de esto existía en la Clase 2 (era deuda intencional): completar una
 *     tarea no tenía forma limpia de notificar a nadie.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { TaskCompletedEvent } from '../../domain/events/task-completed.event';

@Injectable()
export class TaskCompletedHandler {
  private readonly logger = new Logger(TaskCompletedHandler.name);

  @OnEvent(TaskCompletedEvent.NAME)
  handle(event: TaskCompletedEvent): void {
    this.logger.log(
      `✅ Tarea completada: "${event.title}" (id=${event.taskId}) ` +
        `el ${event.occurredOn.toISOString()}`,
    );
    // 💡 Aquí irían efectos reales: enviar email, métricas, integración, etc.
  }
}

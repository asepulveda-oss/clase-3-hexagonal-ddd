/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application
 * 📄 ARCHIVO: complete-task.use-case.ts
 * 🎯 RESPONSABILIDAD: orquestar el "completar tarea": buscar, delegar la regla
 *    al agregado, persistir y publicar el TaskCompletedEvent resultante.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Contener reglas de negocio (transiciones, subtareas). Todo eso vive en
 *     Task.complete().
 *
 * 💡 POR QUÉ — este es el contraste más limpio con la Clase 2:
 *
 *   CLASE 2 (regla en el use case):
 *     if (task.status === 'cancelled') throw new BadRequestException(...);
 *     if (task.status === 'completed') return task;
 *     task.status = 'completed';
 *     task.updatedAt = new Date();
 *
 *   CLASE 3 (regla en el agregado):
 *     task.complete();
 *
 *   Esa única línea encierra: transición válida + invariante de subtareas
 *   pendientes + registro del evento de dominio. El use case ya no sabe nada
 *   de eso; solo coordina persistencia y publicación.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';
import { Task } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { DomainEventPublisher } from '../../domain/ports/domain-event-publisher.port';
import { TaskNotFoundError } from '../../domain/errors/task-not-found.error';
import { TASK_REPOSITORY, DOMAIN_EVENT_PUBLISHER } from '../../tasks.tokens';

@Injectable()
export class CompleteTaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
    @Inject(DOMAIN_EVENT_PUBLISHER)
    private readonly eventPublisher: DomainEventPublisher,
  ) {}

  async execute(id: string): Promise<Task> {
    const task = await this.taskRepository.findById(id);
    if (!task) throw new TaskNotFoundError(id);

    task.complete(); // ← acá vive TODA la regla (transición + subtareas + evento).

    const saved = await this.taskRepository.save(task);

    // Primero persisto, después aviso.
    await this.eventPublisher.publishAll(task.pullDomainEvents());

    return saved;
  }
}

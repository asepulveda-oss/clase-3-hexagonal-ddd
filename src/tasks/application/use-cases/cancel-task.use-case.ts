/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application
 * 📄 ARCHIVO: cancel-task.use-case.ts
 * 🎯 RESPONSABILIDAD: orquestar el "cancelar tarea": buscar, delegar al
 *    agregado, persistir y publicar el TaskCancelledEvent.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: contener la regla de transición. Vive en
 *    Task.cancel() / TaskStatus.transitionTo().
 *
 * 💡 POR QUÉ: igual que complete, en la Clase 2 esto tenía ifs con reglas;
 *    aquí es una línea: task.cancel().
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';
import { Task } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { DomainEventPublisher } from '../../domain/ports/domain-event-publisher.port';
import { TaskNotFoundError } from '../../domain/errors/task-not-found.error';
import { TASK_REPOSITORY, DOMAIN_EVENT_PUBLISHER } from '../../tasks.tokens';

@Injectable()
export class CancelTaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
    @Inject(DOMAIN_EVENT_PUBLISHER)
    private readonly eventPublisher: DomainEventPublisher,
  ) {}

  async execute(id: string): Promise<Task> {
    const task = await this.taskRepository.findById(id);
    if (!task) throw new TaskNotFoundError(id);

    task.cancel();

    const saved = await this.taskRepository.save(task);

    await this.eventPublisher.publishAll(task.pullDomainEvents());

    return saved;
  }
}

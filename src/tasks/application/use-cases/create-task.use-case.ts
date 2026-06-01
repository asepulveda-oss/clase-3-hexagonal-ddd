/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application
 * 📄 ARCHIVO: create-task.use-case.ts
 * 🎯 RESPONSABILIDAD: orquestar la creación de una tarea: delegar al factory
 *    del agregado, persistir y publicar los eventos producidos.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Tomar decisiones de negocio (defaults, validaciones). Eso lo hace
 *     Task.create(). El use case orquesta, no decide reglas.
 *
 * 💡 POR QUÉ:
 *   - En la CLASE 2 el use case construía la tarea inline y asignaba defaults.
 *     Ahora delega a Task.create(), que VALIDA invariantes (título no vacío,
 *     fecha no pasada) y asigna defaults de dominio (status pending, priority
 *     medium). El use case quedó así de fino.
 *   - El paso "drenar y publicar eventos" se centraliza en publishEvents().
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';
import { Task } from '../../domain/task.entity';
import { TaskPriority } from '../../domain/value-objects/task-priority.vo';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { DomainEventPublisher } from '../../domain/ports/domain-event-publisher.port';
import { TASK_REPOSITORY, DOMAIN_EVENT_PUBLISHER } from '../../tasks.tokens';

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: string;
  dueDate?: Date;
}

@Injectable()
export class CreateTaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
    @Inject(DOMAIN_EVENT_PUBLISHER)
    private readonly eventPublisher: DomainEventPublisher,
  ) {}

  async execute(input: CreateTaskInput): Promise<Task> {
    const task = Task.create({
      title: input.title,
      description: input.description ?? null,
      priority: input.priority
        ? TaskPriority.fromString(input.priority)
        : undefined,
      dueDate: input.dueDate ?? null,
    });

    const saved = await this.taskRepository.save(task);

    // Primero persisto, después aviso: drenar los eventos del agregado en
    // memoria (el que los registró) y publicarlos. CreateTask no emite eventos
    // hoy, pero mantenemos el patrón uniforme en todos los use cases.
    await this.eventPublisher.publishAll(task.pullDomainEvents());

    return saved;
  }
}

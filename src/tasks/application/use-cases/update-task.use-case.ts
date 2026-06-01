/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application
 * 📄 ARCHIVO: update-task.use-case.ts
 * 🎯 RESPONSABILIDAD: orquestar la edición de campos editables (title,
 *    description, priority, dueDate) delegando cada cambio a un método del
 *    agregado. NO toca el status (eso es complete/cancel).
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Mutar propiedades sueltas (task.title = ...). Cada cambio pasa por un
 *     método del agregado que valida.
 *
 * 💡 POR QUÉ:
 *   - En la CLASE 2 el use case asignaba propiedades directamente. Ahora delega
 *     a task.rename(), task.changeDescription(), task.reprioritize() y
 *     task.reschedule(). Si llega un title vacío, TaskTitle lo rechaza; si la
 *     fecha es pasada, DueDate la rechaza. Mismo flujo que cualquier entrada.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';
import { Task } from '../../domain/task.entity';
import { TaskPriority } from '../../domain/value-objects/task-priority.vo';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TaskNotFoundError } from '../../domain/errors/task-not-found.error';
import { TASK_REPOSITORY } from '../../tasks.tokens';

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: string;
  dueDate?: Date;
}

@Injectable()
export class UpdateTaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(id: string, input: UpdateTaskInput): Promise<Task> {
    const task = await this.taskRepository.findById(id);
    if (!task) throw new TaskNotFoundError(id);

    if (input.title !== undefined) task.rename(input.title);
    if (input.description !== undefined)
      task.changeDescription(input.description);
    if (input.priority !== undefined)
      task.reprioritize(TaskPriority.fromString(input.priority));
    if (input.dueDate !== undefined) task.reschedule(input.dueDate);

    return this.taskRepository.save(task);
  }
}

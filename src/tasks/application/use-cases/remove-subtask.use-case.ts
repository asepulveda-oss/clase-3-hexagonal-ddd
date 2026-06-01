/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application
 * 📄 ARCHIVO: remove-subtask.use-case.ts
 * 🎯 RESPONSABILIDAD: orquestar la eliminación de una subtarea de una Task.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Borrar la subtarea por fuera del agregado. Usa task.removeSubtask(id),
 *     que valida que pertenezca al agregado (SubtaskNotFoundError si no).
 *
 * 💡 POR QUÉ:
 *   - El agregado es el dueño de su colección de subtareas. Quitar una es una
 *     operación de dominio que mantiene la consistencia interna.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';
import { Task } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TaskNotFoundError } from '../../domain/errors/task-not-found.error';
import { TASK_REPOSITORY } from '../../tasks.tokens';

@Injectable()
export class RemoveSubtaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(taskId: string, subtaskId: string): Promise<Task> {
    const task = await this.taskRepository.findById(taskId);
    if (!task) throw new TaskNotFoundError(taskId);

    task.removeSubtask(subtaskId);

    return this.taskRepository.save(task);
  }
}

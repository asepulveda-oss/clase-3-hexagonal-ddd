/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application
 * 📄 ARCHIVO: complete-subtask.use-case.ts
 * 🎯 RESPONSABILIDAD: orquestar el "completar una subtarea" de una Task.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Buscar/mutar la Subtask directamente. Pasa por task.completeSubtask(id),
 *     que sabe encontrarla y lanzar SubtaskNotFoundError si no existe.
 *
 * 💡 POR QUÉ:
 *   - Completar subtareas es justo lo que habilita luego completar la Task
 *     (recordá la INVARIANTE ESTRELLA). Mantener la mutación dentro del
 *     agregado garantiza que el estado del conjunto siempre sea coherente.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';
import { Task } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TaskNotFoundError } from '../../domain/errors/task-not-found.error';
import { TASK_REPOSITORY } from '../../tasks.tokens';

@Injectable()
export class CompleteSubtaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(taskId: string, subtaskId: string): Promise<Task> {
    const task = await this.taskRepository.findById(taskId);
    if (!task) throw new TaskNotFoundError(taskId);

    task.completeSubtask(subtaskId);

    return this.taskRepository.save(task);
  }
}

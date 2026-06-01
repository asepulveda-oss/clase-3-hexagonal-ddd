/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application
 * 📄 ARCHIVO: add-subtask.use-case.ts
 * 🎯 RESPONSABILIDAD: orquestar el alta de una subtarea dentro de una Task.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Crear la Subtask por su cuenta (`new Subtask`) ni validar su título. Eso
 *     es responsabilidad del agregado: task.addSubtask(title).
 *
 * 💡 POR QUÉ:
 *   - La Subtask es una entidad INTERNA del agregado. La consistencia del
 *     conjunto Task+Subtasks la garantiza la Task. El use case solo busca el
 *     agregado, le pide que agregue la subtarea y persiste el agregado entero.
 *   - Esta capacidad no existía en la Clase 2 (su dominio no tenía subtareas).
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';
import { Task } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TaskNotFoundError } from '../../domain/errors/task-not-found.error';
import { TASK_REPOSITORY } from '../../tasks.tokens';

export interface AddSubtaskInput {
  title: string;
}

@Injectable()
export class AddSubtaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(taskId: string, input: AddSubtaskInput): Promise<Task> {
    const task = await this.taskRepository.findById(taskId);
    if (!task) throw new TaskNotFoundError(taskId);

    task.addSubtask(input.title);

    return this.taskRepository.save(task);
  }
}

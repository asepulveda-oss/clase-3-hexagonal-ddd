/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application
 * 📄 ARCHIVO: delete-task.use-case.ts
 * 🎯 RESPONSABILIDAD: eliminar una tarea (y, en cascada en la BD, sus subtareas)
 *    tras verificar que existe.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: conocer detalles de la BD ni de la cascada SQL.
 *    Solo coordina; el repositorio sabe persistir.
 *
 * 💡 POR QUÉ: validamos existencia primero para poder lanzar TaskNotFoundError
 *    (404) en vez de un borrado silencioso de algo inexistente.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TaskNotFoundError } from '../../domain/errors/task-not-found.error';
import { TASK_REPOSITORY } from '../../tasks.tokens';

@Injectable()
export class DeleteTaskUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(id: string): Promise<void> {
    const task = await this.taskRepository.findById(id);
    if (!task) throw new TaskNotFoundError(id);
    await this.taskRepository.delete(id);
  }
}

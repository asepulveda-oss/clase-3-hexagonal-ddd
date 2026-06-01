/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application
 * 📄 ARCHIVO: find-task-by-id.use-case.ts
 * 🎯 RESPONSABILIDAD: devolver una tarea por id o lanzar TaskNotFoundError.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: lanzar NotFoundException de Nest. La application
 *    layer no conoce HTTP.
 *
 * 💡 POR QUÉ:
 *   - En la CLASE 2 (referencia) este caso aún lanzaba el error de dominio pero
 *     no había filtro: explotaba como 500 (deuda intencional). En la CLASE 3
 *     ya incluimos el DomainExceptionFilter, así que TaskNotFoundError se
 *     traduce a 404 correctamente.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';
import { Task } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TaskNotFoundError } from '../../domain/errors/task-not-found.error';
import { TASK_REPOSITORY } from '../../tasks.tokens';

@Injectable()
export class FindTaskByIdUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(id: string): Promise<Task> {
    const task = await this.taskRepository.findById(id);
    if (!task) {
      throw new TaskNotFoundError(id);
    }
    return task;
  }
}

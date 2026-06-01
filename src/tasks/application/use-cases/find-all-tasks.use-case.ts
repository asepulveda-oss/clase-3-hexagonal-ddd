/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Application
 * 📄 ARCHIVO: find-all-tasks.use-case.ts
 * 🎯 RESPONSABILIDAD: devolver todas las tareas (consulta de solo lectura).
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: filtrar/transformar reglas de negocio. Solo lee.
 *
 * 💡 POR QUÉ: una consulta no muta nada ni produce eventos; por eso este use
 *    case ni siquiera necesita el publisher. Mantener los casos de lectura
 *    delgados es parte del diseño.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Inject, Injectable } from '@nestjs/common';
import { Task } from '../../domain/task.entity';
import { TaskRepositoryPort } from '../../domain/ports/task.repository.port';
import { TASK_REPOSITORY } from '../../tasks.tokens';

@Injectable()
export class FindAllTasksUseCase {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepositoryPort,
  ) {}

  async execute(): Promise<Task[]> {
    return this.taskRepository.findAll();
  }
}

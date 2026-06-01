/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure (Persistence / TypeORM)
 * 📄 ARCHIVO: task.mapper.ts
 * 🎯 RESPONSABILIDAD: traducir entre el AGREGADO Task (+ sus Subtasks) y las
 *    entidades ORM (TaskOrmEntity + SubtaskOrmEntity[]). Es el FIREWALL entre
 *    dominio y persistencia.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Dejar que el use case o el controller vean una *OrmEntity.
 *   - Romper la encapsulación del agregado (usa reconstitute/toSnapshot).
 *
 * 💡 POR QUÉ:
 *   - toDomain() usa Task.reconstitute(snapshot) para rehidratar un agregado
 *     VÁLIDO desde la BD, incluyendo sus subtareas.
 *   - toOrm() usa task.toSnapshot() para volver a primitivos y construir las
 *     filas (la fila de la tarea + una fila por subtarea) sin tocar internos.
 *   - NUEVO respecto a la Clase 2: el mapper ahora maneja la colección de
 *     subtareas en ambas direcciones.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Task } from '../../../domain/task.entity';
import { TaskOrmEntity } from './task.orm-entity';
import { SubtaskOrmEntity } from './subtask.orm-entity';

export class TaskMapper {
  static toDomain(orm: TaskOrmEntity): Task {
    return Task.reconstitute({
      id: orm.id,
      title: orm.title,
      description: orm.description,
      status: orm.status,
      priority: orm.priority,
      dueDate: orm.dueDate,
      subtasks: (orm.subtasks ?? []).map((s) => ({
        id: s.id,
        title: s.title,
        completed: s.completed,
      })),
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  static toOrm(task: Task): TaskOrmEntity {
    const s = task.toSnapshot();
    const orm = new TaskOrmEntity();
    orm.id = s.id;
    orm.title = s.title;
    orm.description = s.description;
    orm.status = s.status;
    orm.priority = s.priority;
    orm.dueDate = s.dueDate;
    orm.createdAt = s.createdAt;
    orm.updatedAt = s.updatedAt;
    orm.subtasks = s.subtasks.map((sub) => {
      const subOrm = new SubtaskOrmEntity();
      subOrm.id = sub.id;
      subOrm.title = sub.title;
      subOrm.completed = sub.completed;
      subOrm.taskId = s.id;
      return subOrm;
    });
    return orm;
  }
}

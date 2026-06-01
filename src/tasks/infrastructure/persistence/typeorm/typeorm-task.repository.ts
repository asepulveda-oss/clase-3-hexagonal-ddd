/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure (Persistence / TypeORM)
 * 📄 ARCHIVO: typeorm-task.repository.ts
 * 🎯 RESPONSABILIDAD: ADAPTADOR concreto del puerto TaskRepositoryPort usando
 *    TypeORM + SQLite. Traduce con el mapper y delega en el Repository de TypeORM.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Contener reglas de negocio. Es un adaptador "tonto": mapea y guarda.
 *   - Devolver entidades ORM hacia arriba (siempre devuelve el agregado).
 *
 * 💡 POR QUÉ:
 *   - Es la implementación que el módulo enchufa al token TASK_REPOSITORY. El
 *     resto de la app solo conoce el puerto.
 *   - NUEVO respecto a la Clase 2: al guardar, primero recargamos las subtareas
 *     existentes para que el cascade + orphanedRowAction sincronice altas, bajas
 *     y cambios del agregado en una sola operación.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from '../../../domain/task.entity';
import { TaskRepositoryPort } from '../../../domain/ports/task.repository.port';
import { TaskStatusValue } from '../../../domain/value-objects/task-status.vo';
import { TaskMapper } from './task.mapper';
import { TaskOrmEntity } from './task.orm-entity';

@Injectable()
export class TypeOrmTaskRepository implements TaskRepositoryPort {
  constructor(
    @InjectRepository(TaskOrmEntity)
    private readonly repo: Repository<TaskOrmEntity>,
  ) {}

  async save(task: Task): Promise<Task> {
    const orm = TaskMapper.toOrm(task);
    const saved = await this.repo.save(orm);
    // Releemos para asegurar que las subtareas vienen completas (eager).
    const reloaded = await this.repo.findOne({ where: { id: saved.id } });
    return TaskMapper.toDomain(reloaded ?? saved);
  }

  async findAll(): Promise<Task[]> {
    const list = await this.repo.find({ order: { createdAt: 'DESC' } });
    return list.map(TaskMapper.toDomain);
  }

  async findById(id: string): Promise<Task | null> {
    const orm = await this.repo.findOne({ where: { id } });
    return orm ? TaskMapper.toDomain(orm) : null;
  }

  async findByStatus(status: TaskStatusValue): Promise<Task[]> {
    const list = await this.repo.find({
      where: { status },
      order: { createdAt: 'DESC' },
    });
    return list.map(TaskMapper.toDomain);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete({ id });
  }
}

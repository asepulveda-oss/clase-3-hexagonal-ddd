/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure (Persistence / In-Memory)
 * 📄 ARCHIVO: in-memory-task.repository.ts
 * 🎯 RESPONSABILIDAD: implementación del puerto TaskRepositoryPort en memoria
 *    (un Map). Pensada para TESTS y para demostrar la intercambiabilidad de
 *    adaptadores.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Persistir en disco ni conocer SQL/TypeORM.
 *   - Tener reglas de negocio.
 *
 * 💡 POR QUÉ:
 *   - Es el otro adaptador del mismo puerto: probar un use case con ESTE repo
 *     no necesita levantar NestJS ni una BD. Cambiar TypeORM ↔ InMemory es solo
 *     una línea en el módulo (o pasar la instancia directo en un test unitario).
 *   - Guardamos el agregado tal cual (la misma instancia): en memoria no hay
 *     mapper, así que el test trabaja con objetos de dominio reales.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Injectable } from '@nestjs/common';
import { Task } from '../../../domain/task.entity';
import { TaskRepositoryPort } from '../../../domain/ports/task.repository.port';
import { TaskStatusValue } from '../../../domain/value-objects/task-status.vo';

@Injectable()
export class InMemoryTaskRepository implements TaskRepositoryPort {
  private readonly store = new Map<string, Task>();

  /** Helper para tests: pre-cargar una tarea sin pasar por save(). */
  seed(task: Task): void {
    this.store.set(task.id.value, task);
  }

  async save(task: Task): Promise<Task> {
    this.store.set(task.id.value, task);
    return task;
  }

  async findAll(): Promise<Task[]> {
    return [...this.store.values()];
  }

  async findById(id: string): Promise<Task | null> {
    return this.store.get(id) ?? null;
  }

  async findByStatus(status: TaskStatusValue): Promise<Task[]> {
    return [...this.store.values()].filter((t) => t.status.value === status);
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }
}

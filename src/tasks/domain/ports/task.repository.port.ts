/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Ports)
 * 📄 ARCHIVO: task.repository.port.ts
 * 🎯 RESPONSABILIDAD: PUERTO de salida para persistir el agregado Task. Define
 *    QUÉ operaciones existen (guardar, buscar, filtrar, eliminar) sin decir CÓMO.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Mencionar TypeORM, SQLite, SQL ni @nestjs/*. El puerto trabaja con el
 *     agregado Task (rico), no con filas ni entidades ORM.
 *
 * 💡 POR QUÉ:
 *   - Igual que en la Clase 2, la inversión de dependencias vive acá: la app
 *     depende de esta abstracción y el módulo decide la implementación concreta
 *     (TypeORM en producción, in-memory en tests). El contrato no cambia.
 *   - El agregado guardado/recuperado incluye SUS subtareas: el repositorio
 *     persiste el agregado COMPLETO como una unidad.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Task } from '../task.entity';
import { TaskStatusValue } from '../value-objects/task-status.vo';

export interface TaskRepositoryPort {
  save(task: Task): Promise<Task>;
  findAll(): Promise<Task[]>;
  findById(id: string): Promise<Task | null>;
  findByStatus(status: TaskStatusValue): Promise<Task[]>;
  delete(id: string): Promise<void>;
}

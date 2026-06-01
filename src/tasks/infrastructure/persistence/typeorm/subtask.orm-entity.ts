/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure (Persistence / TypeORM)
 * 📄 ARCHIVO: subtask.orm-entity.ts
 * 🎯 RESPONSABILIDAD: entidad TypeORM de la tabla `subtasks`. Lado ManyToOne de
 *    la relación con `tasks`. Es persistencia pura, NO la Subtask de dominio.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Importarse desde domain/ ni application/.
 *   - Contener lógica (la de negocio vive en la Subtask del dominio).
 *
 * 💡 POR QUÉ:
 *   - El agregado se persiste en DOS tablas (tasks + subtasks) con relación
 *     OneToMany/ManyToOne. onDelete CASCADE asegura que al borrar una tarea se
 *     borren sus subtareas: la integridad del agregado también vale en la BD.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { TaskOrmEntity } from './task.orm-entity';

@Entity({ name: 'subtasks' })
export class SubtaskOrmEntity {
  @PrimaryColumn({ type: 'varchar', length: 36 })
  id!: string;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'boolean', default: false })
  completed!: boolean;

  @ManyToOne(() => TaskOrmEntity, (task) => task.subtasks, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'taskId' })
  task!: TaskOrmEntity;

  @Column({ type: 'varchar', length: 36 })
  taskId!: string;
}

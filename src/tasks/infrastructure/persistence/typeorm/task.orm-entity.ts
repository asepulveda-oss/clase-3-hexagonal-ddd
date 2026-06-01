/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Infrastructure (Persistence / TypeORM)
 * 📄 ARCHIVO: task.orm-entity.ts
 * 🎯 RESPONSABILIDAD: entidad TypeORM de la tabla `tasks`. Es un detalle de
 *    persistencia, NO la entidad de dominio. Declara la relación OneToMany con
 *    sus subtareas.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Importarse desde domain/ ni application/.
 *   - Filtrarse al controller (el controller solo ve el agregado Task).
 *   - Contener lógica de negocio.
 *
 * 💡 POR QUÉ:
 *   - Igual que en la Clase 2 SEPARAMOS dominio y persistencia: `Task`
 *     (domain) no tiene decoradores; `TaskOrmEntity` (este archivo) sí. El
 *     precio es un mapper; el beneficio, poder cambiar de BD tocando solo esta
 *     capa.
 *   - NUEVO en la Clase 3: la relación OneToMany con SubtaskOrmEntity. El
 *     `cascade` y `eager` permiten guardar/leer el agregado COMPLETO en una
 *     operación, respetando que Task+Subtasks son una unidad de consistencia.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { SubtaskOrmEntity } from './subtask.orm-entity';

@Entity({ name: 'tasks' })
export class TaskOrmEntity {
  @PrimaryColumn({ type: 'varchar', length: 36 })
  id!: string;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 20 })
  status!: string;

  @Column({ type: 'varchar', length: 20 })
  priority!: string;

  @Column({ type: 'datetime', nullable: true })
  dueDate!: Date | null;

  @Column({ type: 'datetime' })
  createdAt!: Date;

  @Column({ type: 'datetime' })
  updatedAt!: Date;

  @OneToMany(() => SubtaskOrmEntity, (subtask) => subtask.task, {
    cascade: true, // guardar/actualizar/borrar subtareas junto con la tarea
    eager: true, // al leer una tarea, traer también sus subtareas
    orphanedRowAction: 'delete', // subtarea quitada del agregado → se borra
  })
  subtasks!: SubtaskOrmEntity[];
}

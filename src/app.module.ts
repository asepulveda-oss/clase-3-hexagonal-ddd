/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Wiring (raíz de la app)
 * 📄 ARCHIVO: app.module.ts
 * 🎯 RESPONSABILIDAD: módulo raíz. Configura la BD global, el bus de eventos y
 *    enlaza el módulo de dominio Tasks.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER: contener lógica de negocio.
 *
 * 💡 POR QUÉ:
 *   - NUEVO respecto a la Clase 2: registramos EventEmitterModule.forRoot()
 *     (habilita @nestjs/event-emitter, base de los Domain Events) y la entidad
 *     ORM de subtareas, además de la de tareas. synchronize:true crea ambas
 *     tablas automáticamente (cómodo para el taller; en prod, migraciones).
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TaskOrmEntity } from './tasks/infrastructure/persistence/typeorm/task.orm-entity';
import { SubtaskOrmEntity } from './tasks/infrastructure/persistence/typeorm/subtask.orm-entity';
import { TasksModule } from './tasks/tasks.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      // sql.js = SQLite en WebAssembly: sin compilación nativa, corre en cualquier Node.
      type: 'sqljs',
      location: 'clase-3-ddd.sqlite',
      autoSave: true,
      entities: [TaskOrmEntity, SubtaskOrmEntity],
      synchronize: true, // OK para taller; en prod usar migraciones.
    }),
    EventEmitterModule.forRoot(), // habilita el bus de Domain Events
    TasksModule,
  ],
})
export class AppModule {}

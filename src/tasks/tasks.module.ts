/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Wiring (raíz del módulo Tasks)
 * 📄 ARCHIVO: tasks.module.ts
 * 🎯 RESPONSABILIDAD: COMPOSITION ROOT del bounded context "Tasks". Es el único
 *    lugar que conoce las implementaciones concretas y las enchufa a los puertos.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Contener lógica de negocio. Solo cablea (DI).
 *
 * 💡 POR QUÉ:
 *   - Acá ocurre la inversión de dependencias: decimos
 *       { provide: TASK_REPOSITORY, useClass: TypeOrmTaskRepository }
 *       { provide: DOMAIN_EVENT_PUBLISHER, useClass: EventEmitterDomainEventPublisher }
 *     Para tests E2E, cambiar TypeOrmTaskRepository por InMemoryTaskRepository
 *     es UNA línea; nada más se toca.
 *   - NUEVO respecto a la Clase 2: registramos también la entidad ORM de
 *     subtareas, el publisher de eventos (puerto NUEVO) y el handler que
 *     reacciona a TaskCompletedEvent.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TaskOrmEntity } from './infrastructure/persistence/typeorm/task.orm-entity';
import { SubtaskOrmEntity } from './infrastructure/persistence/typeorm/subtask.orm-entity';
import { TypeOrmTaskRepository } from './infrastructure/persistence/typeorm/typeorm-task.repository';
import { EventEmitterDomainEventPublisher } from './infrastructure/events/event-emitter-domain-event.publisher';
import { TaskCompletedHandler } from './infrastructure/events/task-completed.handler';
import { TasksController } from './infrastructure/http/tasks.controller';

import { CreateTaskUseCase } from './application/use-cases/create-task.use-case';
import { FindAllTasksUseCase } from './application/use-cases/find-all-tasks.use-case';
import { FindTaskByIdUseCase } from './application/use-cases/find-task-by-id.use-case';
import { UpdateTaskUseCase } from './application/use-cases/update-task.use-case';
import { CompleteTaskUseCase } from './application/use-cases/complete-task.use-case';
import { CancelTaskUseCase } from './application/use-cases/cancel-task.use-case';
import { DeleteTaskUseCase } from './application/use-cases/delete-task.use-case';
import { AddSubtaskUseCase } from './application/use-cases/add-subtask.use-case';
import { CompleteSubtaskUseCase } from './application/use-cases/complete-subtask.use-case';
import { RemoveSubtaskUseCase } from './application/use-cases/remove-subtask.use-case';

import { TASK_REPOSITORY, DOMAIN_EVENT_PUBLISHER } from './tasks.tokens';

@Module({
  imports: [TypeOrmModule.forFeature([TaskOrmEntity, SubtaskOrmEntity])],
  controllers: [TasksController],
  providers: [
    // Use cases (application layer)
    CreateTaskUseCase,
    FindAllTasksUseCase,
    FindTaskByIdUseCase,
    UpdateTaskUseCase,
    CompleteTaskUseCase,
    CancelTaskUseCase,
    DeleteTaskUseCase,
    AddSubtaskUseCase,
    CompleteSubtaskUseCase,
    RemoveSubtaskUseCase,

    // Handlers de eventos de dominio (reaccionan; no deciden reglas)
    TaskCompletedHandler,

    // Wiring de los PUERTOS a sus adaptadores concretos.
    // ⬇️ Las dos líneas más importantes de toda la arquitectura.
    {
      provide: TASK_REPOSITORY,
      useClass: TypeOrmTaskRepository,
    },
    {
      provide: DOMAIN_EVENT_PUBLISHER,
      useClass: EventEmitterDomainEventPublisher,
    },
  ],
})
export class TasksModule {}

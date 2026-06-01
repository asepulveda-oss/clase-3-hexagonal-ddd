/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📄 ARCHIVO: complete-task.use-case.spec.ts
 * 🎯 ROL: Test del use case con el adaptador InMemoryTaskRepository (sin BD).
 *
 * 📘 EXPLICACIÓN:
 * Como el use case delega TODA la regla al agregado, el test verifica el FLUJO
 * (encontrar → completar → persistir → publicar evento) y deja los detalles de
 * transiciones/invariantes a task.aggregate.spec.ts.
 *
 * Usamos el InMemoryTaskRepository real (es otro adaptador del mismo puerto) y
 * un publisher de eventos espía para comprobar que el evento se publica tras
 * persistir. Construimos tareas con Task.create()/reconstitute() porque el
 * constructor es privado.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { CompleteTaskUseCase } from '../src/tasks/application/use-cases/complete-task.use-case';
import { InMemoryTaskRepository } from '../src/tasks/infrastructure/persistence/in-memory/in-memory-task.repository';
import { DomainEventPublisher } from '../src/tasks/domain/ports/domain-event-publisher.port';
import { DomainEvent } from '../src/tasks/domain/events/domain-event';
import { TaskCompletedEvent } from '../src/tasks/domain/events/task-completed.event';
import { Task } from '../src/tasks/domain/task.entity';
import { InvalidTaskStatusTransitionError } from '../src/tasks/domain/errors/invalid-task-status-transition.error';
import { PendingSubtasksError } from '../src/tasks/domain/errors/pending-subtasks.error';

/** Publisher espía: guarda lo publicado para poder afirmar sobre ello. */
class SpyEventPublisher implements DomainEventPublisher {
  public readonly published: DomainEvent[] = [];
  async publishAll(events: DomainEvent[]): Promise<void> {
    this.published.push(...events);
  }
}

const VALID_UUID = '11111111-1111-4111-8111-111111111111';

describe('CompleteTaskUseCase (con InMemoryTaskRepository)', () => {
  it('completa una tarea pendiente y publica TaskCompletedEvent', async () => {
    const repo = new InMemoryTaskRepository();
    const publisher = new SpyEventPublisher();
    const task = Task.create({ title: 'demo' });
    repo.seed(task);
    const useCase = new CompleteTaskUseCase(repo, publisher);

    const result = await useCase.execute(task.id.value);

    expect(result.status.value).toBe('completed');
    expect(publisher.published).toHaveLength(1);
    expect(publisher.published[0]).toBeInstanceOf(TaskCompletedEvent);
  });

  it('rechaza completar una tarea cancelada (sin publicar evento)', async () => {
    const repo = new InMemoryTaskRepository();
    const publisher = new SpyEventPublisher();
    const cancelled = Task.reconstitute({
      id: VALID_UUID,
      title: 'demo',
      description: null,
      status: 'cancelled',
      priority: 'medium',
      dueDate: null,
      subtasks: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    repo.seed(cancelled);
    const useCase = new CompleteTaskUseCase(repo, publisher);

    await expect(useCase.execute(VALID_UUID)).rejects.toBeInstanceOf(
      InvalidTaskStatusTransitionError,
    );
    expect(publisher.published).toHaveLength(0);
  });

  it('rechaza completar si hay subtareas pendientes (invariante estrella)', async () => {
    const repo = new InMemoryTaskRepository();
    const publisher = new SpyEventPublisher();
    const task = Task.create({ title: 'con subtareas' });
    task.addSubtask('paso 1');
    repo.seed(task);
    const useCase = new CompleteTaskUseCase(repo, publisher);

    await expect(useCase.execute(task.id.value)).rejects.toBeInstanceOf(
      PendingSubtasksError,
    );
    expect(publisher.published).toHaveLength(0);
  });

  it('completar dos veces es idempotente', async () => {
    const repo = new InMemoryTaskRepository();
    const publisher = new SpyEventPublisher();
    const task = Task.create({ title: 'demo' });
    repo.seed(task);
    const useCase = new CompleteTaskUseCase(repo, publisher);

    await useCase.execute(task.id.value);
    const result = await useCase.execute(task.id.value);

    expect(result.status.value).toBe('completed');
  });
});
